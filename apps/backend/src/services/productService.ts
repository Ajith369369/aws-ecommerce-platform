import axios from "axios";
import { env } from "../config/env";
import { redisClient } from "../config/redis";
import { NotFoundError } from "../errors/AppError";
import { Product } from "../models/Product";
import { logger } from "../utils/logger";

const CACHE_TTL = 300; // 5 minutes
const PRODUCT_CACHE_PREFIX = "product:";
const PRODUCTS_LIST_CACHE_KEY = "products:list";

/**
 * Get all products with caching
 */
export async function getProducts(query?: {
  category?: string;
  limit?: number;
  skip?: number;
}) {
  // Try cache first
  const cacheKey = query?.category
    ? `${PRODUCTS_LIST_CACHE_KEY}:${query.category}`
    : PRODUCTS_LIST_CACHE_KEY;

  const cached = await redisClient.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Build query
  const mongoQuery: any = {};
  if (query?.category) {
    mongoQuery.category = query.category;
  }

  const products = await Product.find(mongoQuery)
    .sort({ createdAt: -1 })
    .limit(query?.limit || 100)
    .skip(query?.skip || 0)
    .lean();

  // Cache result
  await redisClient.setEx(cacheKey, CACHE_TTL, JSON.stringify(products));

  return products;
}

/**
 * Get product by ID
 */
export async function getProductById(id: string) {
  // Try cache first
  const cacheKey = `${PRODUCT_CACHE_PREFIX}${id}`;
  const cached = await redisClient.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const product = await Product.findById(id).lean();
  if (!product) {
    throw new NotFoundError("Product", id);
  }

  // Cache result
  await redisClient.setEx(cacheKey, CACHE_TTL, JSON.stringify(product));

  return product;
}

/**
 * Sync products from external API
 * This is called by BullMQ job
 */
export async function syncProductsFromExternalAPI(): Promise<{
  synced: number;
  errors: number;
}> {
  try {
    logger.info("Starting product sync from external API");

    const response = await axios.get(`${env.EXTERNAL_API_BASE_URL}/products`);
    const products = response.data;

    let synced = 0;
    let errors = 0;

    for (const productData of products) {
      try {
        await Product.findOneAndUpdate(
          { externalId: productData.id },
          {
            externalId: productData.id,
            title: productData.title,
            price: productData.price,
            description: productData.description,
            category: productData.category,
            image: productData.image,
            rating: productData.rating,
            syncedAt: new Date(),
          },
          { upsert: true, new: true }
        );

        // Invalidate cache
        await redisClient.del(PRODUCTS_LIST_CACHE_KEY);
        await redisClient.del(`${PRODUCTS_LIST_CACHE_KEY}:${productData.category}`);

        synced++;
      } catch (error) {
        logger.error({ error, productId: productData.id }, "Error syncing product");
        errors++;
      }
    }

    logger.info({ synced, errors }, "Product sync completed");

    return { synced, errors };
  } catch (error) {
    logger.error({ error }, "Failed to sync products from external API");
    throw error;
  }
}

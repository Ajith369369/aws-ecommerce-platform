import { Request, Response, Router } from "express";
import { authenticate } from "../middleware/auth";
import { getProductById, getProducts } from "../services/productService";

const router = Router();

// All product routes require authentication
router.use(authenticate);

/**
 * GET /api/v1/products
 * Get all products with optional filtering
 */
router.get("/", async (req: Request, res: Response) => {
  const { category, limit, skip } = req.query;

  const products = await getProducts({
    category: category as string | undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
    skip: skip ? parseInt(skip as string, 10) : undefined,
  });

  res.json({ products });
});

/**
 * GET /api/v1/products/:id
 * Get product by ID
 */
router.get("/:id", async (req: Request, res: Response) => {
  const product = await getProductById(req.params.id);
  res.json({ product });
});

export default router;

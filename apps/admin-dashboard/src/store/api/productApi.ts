import { baseApi } from "./baseApi";

export interface Product {
  _id: string;
  externalId: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  s3Key?: string;
  s3Url?: string;
  rating?: {
    rate: number;
    count: number;
  };
  syncedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  products: Product[];
}

export interface ProductResponse {
  product: Product;
}

/**
 * Product API slice
 */
export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<
      ProductsResponse,
      { category?: string; limit?: number; skip?: number }
    >({
      query: (params) => ({
        url: "/products",
        params,
      }),
      providesTags: ["Product"],
    }),
    getProduct: builder.query<ProductResponse, string>({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: "Product", id }],
    }),
  }),
});

export const { useGetProductsQuery, useGetProductQuery } = productApi;

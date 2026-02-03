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

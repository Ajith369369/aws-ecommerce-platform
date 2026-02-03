import mongoose, { Document, Schema } from "mongoose";

export interface IProduct extends Document {
  externalId: number; // ID from Fake Store API
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  s3Key?: string; // S3 object key if uploaded
  s3Url?: string; // S3 URL if uploaded
  rating?: {
    rate: number;
    count: number;
  };
  syncedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    externalId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
    },
    s3Key: {
      type: String,
    },
    s3Url: {
      type: String,
    },
    rating: {
      rate: {
        type: Number,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        min: 0,
      },
    },
    syncedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for common queries
ProductSchema.index({ category: 1, price: 1 });
ProductSchema.index({ createdAt: -1 });

export const Product = mongoose.model<IProduct>("Product", ProductSchema);

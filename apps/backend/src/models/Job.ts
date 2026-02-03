import mongoose, { Document, Schema } from "mongoose";

export type JobStatus = "pending" | "active" | "completed" | "failed";
export type JobType = "product-sync" | "order-processing" | "report-generation";

export interface IJob extends Document {
  jobId: string; // BullMQ job ID
  type: JobType;
  status: JobStatus;
  progress?: number; // 0-100
  result?: any;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    jobId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["product-sync", "order-processing", "report-generation"],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "active", "completed", "failed"],
      default: "pending",
      index: true,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
    },
    result: {
      type: Schema.Types.Mixed,
    },
    error: {
      type: String,
    },
    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common queries
JobSchema.index({ status: 1, createdAt: -1 });
JobSchema.index({ type: 1, status: 1 });

export const Job = mongoose.model<IJob>("Job", JobSchema);

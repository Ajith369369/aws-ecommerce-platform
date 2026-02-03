import {
    DeleteObjectCommand,
    GetObjectCommand,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";
import { env } from "../config/env";
import { logger } from "../utils/logger";

const s3Client = new S3Client({
  region: env.AWS_REGION,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Upload file to S3
 */
export async function uploadFile(
  file: Buffer,
  contentType: string,
  key?: string
): Promise<{ key: string; url: string }> {
  const fileKey = key || `${uuidv4()}-${Date.now()}`;

  try {
    const command = new PutObjectCommand({
      Bucket: env.AWS_S3_BUCKET_NAME,
      Key: fileKey,
      Body: file,
      ContentType: contentType,
    });

    await s3Client.send(command);

    const url = `https://${env.AWS_S3_BUCKET_NAME}.s3.${env.AWS_REGION}.amazonaws.com/${fileKey}`;

    logger.info({ key: fileKey }, "File uploaded to S3");

    return { key: fileKey, url };
  } catch (error) {
    logger.error({ error, key: fileKey }, "Failed to upload file to S3");
    throw error;
  }
}

/**
 * Get presigned URL for file upload (for frontend direct upload)
 */
export async function getPresignedUploadUrl(
  contentType: string,
  key?: string,
  expiresIn: number = 3600
): Promise<{ key: string; url: string }> {
  const fileKey = key || `${uuidv4()}-${Date.now()}`;

  const command = new PutObjectCommand({
    Bucket: env.AWS_S3_BUCKET_NAME,
    Key: fileKey,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn });

  return { key: fileKey, url };
}

/**
 * Get presigned URL for file download
 */
export async function getPresignedDownloadUrl(
  key: string,
  expiresIn: number = 3600
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: env.AWS_S3_BUCKET_NAME,
    Key: key,
  });

  return await getSignedUrl(s3Client, command, { expiresIn });
}

/**
 * Delete file from S3
 */
export async function deleteFile(key: string): Promise<void> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: env.AWS_S3_BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(command);

    logger.info({ key }, "File deleted from S3");
  } catch (error) {
    logger.error({ error, key }, "Failed to delete file from S3");
    throw error;
  }
}

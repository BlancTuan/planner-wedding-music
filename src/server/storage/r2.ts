import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { AppError } from "@/server/errors";
import { getEnv } from "@/server/env";

let cached: { client: S3Client; bucket: string } | null = null;

function target() {
  if (cached) return cached;
  const { r2 } = getEnv();
  if (!r2.endpoint || !r2.bucket || !r2.accessKeyId || !r2.secretAccessKey) {
    throw new AppError(500, "R2_NOT_CONFIGURED", "Chưa cấu hình Cloudflare R2.");
  }
  cached = {
    bucket: r2.bucket,
    client: new S3Client({
      region: "auto",
      endpoint: r2.endpoint,
      credentials: { accessKeyId: r2.accessKeyId, secretAccessKey: r2.secretAccessKey },
    }),
  };
  return cached;
}

function contentType(key: string): string {
  if (key.endsWith(".mp3")) return "audio/mpeg";
  if (key.endsWith(".wav")) return "audio/wav";
  if (key.endsWith(".zip")) return "application/zip";
  if (key.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

function isMissing(error: unknown): boolean {
  const meta = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return meta.name === "NoSuchKey" || meta.name === "NotFound" || meta.$metadata?.httpStatusCode === 404;
}

export async function r2Put(key: string, data: Buffer): Promise<void> {
  const { client, bucket } = target();
  await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentType: contentType(key) }));
}

export async function r2Get(key: string): Promise<Buffer | null> {
  const { client, bucket } = target();
  try {
    const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!result.Body) return null;
    return Buffer.from(await result.Body.transformToByteArray());
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export async function r2Exists(key: string): Promise<boolean> {
  const { client, bucket } = target();
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (error) {
    if (isMissing(error)) return false;
    throw error;
  }
}

export async function r2Delete(key: string): Promise<void> {
  const { client, bucket } = target();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

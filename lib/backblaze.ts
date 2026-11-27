import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const keyId = process.env.BACKBLAZE_KEY_ID || '';
const appKey = process.env.BACKBLAZE_APPLICATION_KEY || '';
const bucketName = process.env.BACKBLAZE_BUCKET_NAME || 'isfest2027-storage';
const region = process.env.BACKBLAZE_REGION || 'us-west-004';
const endpoint = process.env.BACKBLAZE_ENDPOINT || `https://s3.${region}.backblazeb2.com`;
const publicUrlBase = process.env.NEXT_PUBLIC_BACKBLAZE_PUBLIC_URL || '';

export const isBackblazeConfigured = Boolean(keyId && appKey && bucketName);

let s3Client: S3Client | null = null;

export function getBackblazeClient(): S3Client | null {
  if (!isBackblazeConfigured) {
    return null;
  }
  if (!s3Client) {
    s3Client = new S3Client({
      endpoint,
      region,
      credentials: {
        accessKeyId: keyId,
        secretAccessKey: appKey,
      },
    });
  }
  return s3Client;
}

export interface UploadResult {
  success: boolean;
  fileUrl: string;
  key: string;
  error?: string;
}

/**
 * Upload a file to Backblaze B2 bucket
 */
export async function uploadToBackblaze({
  buffer,
  fileName,
  contentType,
  folder = 'payment-proofs',
}: {
  buffer: Buffer;
  fileName: string;
  contentType: string;
  folder?: string;
}): Promise<UploadResult> {
  const client = getBackblazeClient();
  const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const uniqueKey = `${folder}/${Date.now()}-${sanitizedName}`;

  // If Backblaze is not configured yet in .env, gracefully fallback
  if (!client) {
    console.warn('[Backblaze B2] Credentials not configured in .env.local. Using fallback preview URL.');
    // Fallback: Return a local simulated URL
    return {
      success: true,
      fileUrl: `/uploads/mock/${uniqueKey}`,
      key: uniqueKey,
    };
  }

  try {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: uniqueKey,
      Body: buffer,
      ContentType: contentType,
    });

    await client.send(command);

    // If public URL base is defined, use it; otherwise build default B2 S3 URL
    const fileUrl = publicUrlBase
      ? `${publicUrlBase.replace(/\/$/, '')}/${uniqueKey}`
      : `${endpoint.replace(/\/$/, '')}/${bucketName}/${uniqueKey}`;

    return {
      success: true,
      fileUrl,
      key: uniqueKey,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Backblaze B2] Upload error:', message);
    return {
      success: false,
      fileUrl: '',
      key: uniqueKey,
      error: message,
    };
  }
}

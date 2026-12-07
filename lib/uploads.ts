import "server-only";

/**
 * Admin uploads go to Vercel Blob on Vercel (its file system is read-only) and to
 * public/uploads elsewhere. The Blob store is private, so files are always served
 * through /api/uploads/<name>, which streams them from Blob.
 *
 * On Vercel the SDK authenticates with BLOB_STORE_ID + the project's OIDC token;
 * elsewhere BLOB_READ_WRITE_TOKEN can be set to use Blob locally.
 */
export const isBlobStorageEnabled = () => !!(process.env.VERCEL || process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export const blobPathFor = (name: string) => `uploads/${name}`;

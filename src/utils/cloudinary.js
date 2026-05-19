import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

// Robust Cloudinary configuration
// Preferred: set CLOUDINARY_URL in .env (format: cloudinary://<api_key>:<api_secret>@<cloud_name>)
// Fallback: set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
const {
  CLOUDINARY_URL,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} = {
  CLOUDINARY_URL: process.env.CLOUDINARY_URL,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
};

function parseCloudinaryUrl(url) {
  try {
    const u = new URL(url.replace('cloudinary://', 'https://'));
    const cloud_name = u.hostname;
    const api_key = decodeURIComponent(u.username);
    const api_secret = decodeURIComponent(u.password);
    if (cloud_name && api_key && api_secret) {
      return { cloud_name, api_key, api_secret };
    }
  } catch {}
  return null;
}

if (CLOUDINARY_URL) {
  // Explicitly parse and configure from CLOUDINARY_URL
  const creds = parseCloudinaryUrl(CLOUDINARY_URL);
  if (creds) {
    cloudinary.config({ ...creds, secure: true });
  } else {
    console.warn('[Cloudinary] Invalid CLOUDINARY_URL format. Falling back to other env vars.');
  }
} else if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
} else {
  // Provide an early, clear signal if misconfigured (without leaking secrets)
  // This will surface on first import; uploads will also throw below.
  console.warn('[Cloudinary] Missing credentials. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET in .env');
}

export async function uploadOnCloudinary(filePath, folder = 'avatars') {
  if (!filePath) throw new Error('No file path provided for upload');
  try {
    // Basic guard if config missing
    const isConfigured = !!(CLOUDINARY_URL || (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET));
    if (!isConfigured) {
      throw new Error('Cloudinary is not configured: set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET');
    }
    // Friendly guard: ensure Cloudinary is configured
    const cfg = cloudinary.config();
    if (!cfg?.api_key && !CLOUDINARY_URL) {
      throw new Error('Cloudinary not configured. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET in .env');
    }
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'image',
      transformation: [{ width: 512, height: 512, crop: 'limit' }],
    });
    return result; // contains secure_url, public_id, etc.
  } finally {
    // Cleanup local temp file if exists
    try { fs.existsSync(filePath) && fs.unlinkSync(filePath); } catch {}
  }
}

export default cloudinary;

// Safe status helper (no secrets)
export function getCloudinaryStatus() {
  const cfg = cloudinary.config();
  let cloudFromUrl = undefined;
  if (!cfg?.cloud_name && CLOUDINARY_URL) {
    const parsed = parseCloudinaryUrl(CLOUDINARY_URL);
    cloudFromUrl = parsed?.cloud_name;
  }
  return {
    configured: !!(CLOUDINARY_URL || (cfg?.api_key && (cfg?.cloud_name || cloudFromUrl))),
    cloudName: cfg?.cloud_name || cloudFromUrl || undefined,
    secure: !!cfg?.secure,
  };
}

import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

// Load environment variables
dotenv.config();

// Check if credentials are set in environment variables
const isCloudinaryConfigured = () => {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
};

// Configure cloudinary only if all credentials are present
if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  console.log('☁️ Cloudinary configured successfully.');
} else {
  console.log('------------------------------------------------------------');
  console.log('⚠️ Cloudinary credentials missing in .env configurations.');
  console.log('📂 Falling back to local data strings for image uploads.');
  console.log('------------------------------------------------------------');
}

/**
 * Uploads a base64 image payload to Cloudinary.
 * If credentials are not set, or the image is not base64, falls back to the original image string.
 * 
 * @param {string} imageString - The image data (Base64 data url or standard web URL)
 * @param {string} folder - Destination folder on Cloudinary
 * @returns {Promise<string>} Secure URL from Cloudinary, or original string on fallback/failure
 */
export const uploadToCloudinary = async (imageString, folder = 'skinbynature') => {
  if (!isCloudinaryConfigured()) {
    return imageString;
  }

  // Only upload if it is a Base64 image payload
  if (typeof imageString === 'string' && imageString.startsWith('data:image')) {
    try {
      console.log(`☁️ Uploading base64 image payload to Cloudinary folder "${folder}"...`);
      const result = await cloudinary.uploader.upload(imageString, {
        folder: folder,
      });
      console.log(`✅ Cloudinary upload successful: ${result.secure_url}`);
      return result.secure_url;
    } catch (err) {
      console.error(`❌ Cloudinary upload failed: ${err.message}. Falling back to raw string.`);
      return imageString;
    }
  }

  return imageString; // Pass through if it is already a web URL
};

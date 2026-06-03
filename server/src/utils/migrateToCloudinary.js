import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import InstagramPost from '../models/InstagramPost.js';
import { uploadToCloudinary } from './cloudinaryHelper.js';

// Load environment variables
dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const migrate = async () => {
  await connectDB();

  console.log('🏁 Starting database media migration to Cloudinary...');

  // 1. Migrate Products
  const products = await Product.find({});
  let productsMigrated = 0;

  for (const product of products) {
    let modified = false;
    const updatedImages = [];

    for (const img of product.images) {
      if (typeof img === 'string' && img.startsWith('data:image')) {
        console.log(`📦 Migrating image for product: "${product.name}"...`);
        const cloudinaryUrl = await uploadToCloudinary(img, 'products');
        if (cloudinaryUrl !== img) {
          updatedImages.push(cloudinaryUrl);
          modified = true;
        } else {
          updatedImages.push(img);
        }
      } else {
        updatedImages.push(img);
      }
    }

    if (modified) {
      product.images = updatedImages;
      await product.save();
      productsMigrated++;
      console.log(`✅ Updated product "${product.name}" with Cloudinary CDN URLs.`);
    }
  }

  // 2. Migrate Instagram Posts
  const posts = await InstagramPost.find({});
  let postsMigrated = 0;

  for (const post of posts) {
    if (typeof post.image === 'string' && post.image.startsWith('data:image')) {
      console.log(`📸 Migrating image for Instagram post ID: ${post._id}...`);
      const cloudinaryUrl = await uploadToCloudinary(post.image, 'instagram');
      if (cloudinaryUrl !== post.image) {
        post.image = cloudinaryUrl;
        await post.save();
        postsMigrated++;
        console.log(`✅ Updated Instagram post ID ${post._id} with Cloudinary CDN URL.`);
      }
    }
  }

  console.log('------------------------------------------------------------');
  console.log('🎉 Media Migration Completed!');
  console.log(`📦 Products Updated: ${productsMigrated}`);
  console.log(`📸 Instagram Feed Posts Updated: ${postsMigrated}`);
  console.log('------------------------------------------------------------');

  mongoose.connection.close();
};

migrate();

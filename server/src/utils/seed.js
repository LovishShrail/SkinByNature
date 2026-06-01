import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import InstagramPost from '../models/InstagramPost.js';
import connectDB from '../config/db.js';

// Setup environment variables in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Product.deleteMany();
    await Coupon.deleteMany();
    await Order.deleteMany();
    await InstagramPost.deleteMany();

    console.log('Database cleared.');

    // Seed Admin User
    const adminUser = await User.create({
      name: 'Admin SkinByNature',
      email: 'admin@skinbynature.com',
      password: 'adminpassword123', // Will be hashed automatically by userSchema
      phone: '9999988888',
      role: 'admin',
      addresses: [{
        street: '12 Botanical Gardens Lane',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001',
        isDefault: true
      }]
    });

    // Seed Standard Test Users
    const standardUser = await User.create({
      name: 'Zara Sen',
      email: 'zara@example.com',
      password: 'password123',
      phone: '9876543210',
      role: 'user',
      addresses: [{
        street: '45 Lotus Residency, Indiranagar',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560038',
        isDefault: true
      }]
    });

    const standardUser2 = await User.create({
      name: 'Ananya Roy',
      email: 'ananya@example.com',
      password: 'password123',
      phone: '9876543211',
      role: 'user',
      addresses: []
    });

    console.log('Users seeded.');

    // Seed Skincare Products
    const products = [
      {
        name: 'D-Tan Soap',
        price: 199,
        description: 'Helps remove tan, gently cleanses and leaves skin fresh and bright. Crafted by hand with organic extracts, it naturally targets pigmentation and sun damage while preserving skin hydration.',
        images: [
          'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600',
          'https://images.unsplash.com/photo-1546554137-f86b9593a222?auto=format&fit=crop&q=80&w=600'
        ],
        category: 'soaps',
        stock: 50,
        benefits: [
          'Removes sun tan and brightens complexion',
          'Gentle daily cleansing without stripping moisture',
          'Evens out skin tone and reveals natural glow'
        ],
        ingredients: [
          'Saponified Coconut Oil',
          'Pure Goat Milk',
          'Lemon Peel Extract',
          'Aloe Vera Juice',
          'Wild Turmeric'
        ],
        usage: [
          'Wet your skin with lukewarm water.',
          'Rub the soap gently between your hands to create a rich lather.',
          'Massage onto face and body in circular motions.',
          'Rinse thoroughly and pat dry. Use daily.'
        ],
        reviews: [],
        rating: 0,
        reviewsCount: 0,
        featured: true
      },
      {
        name: 'Rice Soap',
        price: 199,
        description: 'Gentle care for even tone, fresh and youthful glow. Inspired by ancient Asian beauty secrets, this hand-milled soap combines fermented rice water and essential vitamins for a beautifully translucent texture.',
        images: [
          'https://images.unsplash.com/photo-1546554137-f86b9593a222?auto=format&fit=crop&q=80&w=600',
          'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'
        ],
        category: 'soaps',
        stock: 45,
        benefits: [
          'Evens out skin tone and texture',
          'Leaves skin feeling exceptionally soft and fresh',
          'Imparts a youthful, luminous radiance',
          'Mild formulation safe for sensitive skin'
        ],
        ingredients: [
          'Saponified Olive Oil',
          'Organic Rice Bran Extract',
          'Fermented Rice Water',
          'Vitamin E Oil',
          'Sweet Almond Extract'
        ],
        usage: [
          'Lather up the rice soap in your palms.',
          'Apply the soft foam onto your face and neck.',
          'Leave on for 30 seconds for maximum nutrient absorption.',
          'Rinse off and apply your favorite serum immediately.'
        ],
        reviews: [],
        rating: 0,
        reviewsCount: 0,
        featured: true
      },
      {
        name: 'Besan Soap (100g)',
        price: 199,
        description: 'Time-tested Ayurvedic formulation designed to deeply cleanse and gently exfoliate the skin. Besan (gram flour) acts as a natural cleanser, absorbing excess oils while leaving your skin silky smooth.',
        images: [
          'https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'
        ],
        category: 'soaps',
        stock: 35,
        benefits: [
          'Removes excess oil and unclogs pores',
          'Gently exfoliates dead skin cells',
          'Traditional care for natural softness'
        ],
        ingredients: [
          'Organic Gram Flour (Besan)',
          'Pure Sandalwood Oil',
          'Saponified Coconut Oil',
          'Rosewater',
          'Raw Honey'
        ],
        usage: [
          'Work up a rich, warm lather on wet skin.',
          'Massage onto your face and body, spending time on oilier areas.',
          'Wash off with cool water and dry.'
        ],
        reviews: [],
        rating: 0,
        reviewsCount: 0,
        featured: false
      },
      {
        name: 'Face & Body Scrub (75g)',
        price: 149,
        description: 'Exfoliate, clarify, and soften skin with our nourishing botanical scrub. Infused with walnut shells and botanical oils, it gently removes pollutants and flaky skin to reveal a smooth, hydrated surface.',
        images: [
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600',
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600'
        ],
        category: 'scrubs',
        stock: 40,
        benefits: [
          'Deeply cleanses and removes blackheads',
          'Polishes rough patches on face and body',
          'Promotes healthy blood circulation for a glowing blush'
        ],
        ingredients: [
          'Finely Ground Walnut Shells',
          'Organic Shea Butter',
          'Cold-Pressed Jojoba Oil',
          'Eucalyptus Essential Oil',
          'Vegetable Glycerin'
        ],
        usage: [
          'Take a small scoop of scrub into your hand.',
          'Gently massage in circles over wet face or body (avoid eye area).',
          'Rinse off with warm water.',
          'Use 2-3 times per week.'
        ],
        reviews: [],
        rating: 0,
        reviewsCount: 0,
        featured: true
      },
      {
        name: 'Lip Balm',
        price: 99,
        description: 'Deep nourishment and repair for chapped, dry lips. Made from 100% natural butter and waxes, this nourishing balm locks in long-lasting hydration with a sweet botanical scent.',
        images: [
          'https://images.unsplash.com/photo-1590156546746-c237073c683b?auto=format&fit=crop&q=80&w=600'
        ],
        category: 'lip-care',
        stock: 12, // Low stock on purpose to trigger alerts in Admin dashboard!
        benefits: [
          'Heals dry, chapped lips instantly',
          'Forms a protective barrier against cold/sun',
          'Soft, non-sticky finish with a natural sheen'
        ],
        ingredients: [
          'Natural Beeswax',
          'Unrefined Cocoa Butter',
          'Virgin Coconut Oil',
          'Organic Strawberry Extract',
          'Vitamin E'
        ],
        usage: [
          'Swipe a generous amount across lips.',
          'Reapply throughout the day as needed.',
          'Apply a thick layer before bed as an overnight lip treatment mask.'
        ],
        reviews: [],
        rating: 0,
        reviewsCount: 0,
        featured: true
      },
      {
        name: 'Apricot Serum',
        price: 249,
        description: 'A luxurious lightweight facial oil serum crafted with premium cold-pressed apricot kernels. Rapidly absorbs to deliver intense botanical nutrients, reducing fine lines and restoring skin suppleness.',
        images: [
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=600',
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=600'
        ],
        category: 'serums',
        stock: 25,
        benefits: [
          'Restores hydration and locks in cellular moisture',
          'Smooths fine lines and boots collagen synthesis',
          'Ultra-lightweight feel suitable for all skin types'
        ],
        ingredients: [
          'Cold-Pressed Apricot Kernel Oil',
          'Organic Argan Oil',
          'Rosehip Extract',
          'Neroli Essential Oil',
          'Squalane (derived from olives)'
        ],
        usage: [
          'Cleanse face and mist with rosewater.',
          'Dispense 2-3 drops of serum onto your fingertips.',
          'Warm the oil in your hands and press gently into face and neck.',
          'Pat in upward motions. Ideal for morning and night routines.'
        ],
        reviews: [],
        rating: 0,
        reviewsCount: 0,
        featured: true
      }
    ];

    await Product.create(products);
    console.log('Products seeded.');

    // Seed Active Coupons
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 30); // 30 days active limit

    await Coupon.create([
      {
        code: 'NATURALS20',
        discountPercentage: 20,
        expiryDate: expiry,
        isActive: true,
      },
      {
        code: 'WELCOME10',
        discountPercentage: 10,
        expiryDate: expiry,
        isActive: true,
      },
    ]);

    console.log('Coupons seeded successfully.');

    // Seed default Instagram posts
    await InstagramPost.create([
      {
        image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=400',
        link: 'https://www.instagram.com/p/DYrOFy9B9QM/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
        caption: 'Micro-batches of our botanical soaps made fresh daily! 🌿🧼'
      },
      {
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400',
        link: 'https://www.instagram.com/p/DYmXThHJHHJ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
        caption: 'Dewy mornings with the nourishing Apricot Kernel Serum. 🍑✨'
      },
      {
        image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400',
        link: 'https://www.instagram.com/p/DYrOFy9B9QM/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
        caption: 'Hand-milled luxury, preserving cellular botanical nutrients. 🌸'
      },
      {
        image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=400',
        link: 'https://www.instagram.com/p/DYmXThHJHHJ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
        caption: 'Gentle on skin, kind to nature. Botanical care, fresh batch luxury. 🌿🛁'
      }
    ]);

    console.log('Instagram posts seeded.');
    console.log('Database Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error(`Error with seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();

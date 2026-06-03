import Product from '../models/Product.js';
import Subscriber from '../models/Subscriber.js';
import { sendNewProductAnnouncement } from '../utils/emailHelper.js';
import { uploadToCloudinary } from '../utils/cloudinaryHelper.js';

// @desc    Fetch all products with filtering, search, and sorting
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { keyword, category, minPrice, maxPrice, sort, featured } = req.query;

    const query = {};

    // High-performance Text Index Search
    if (keyword) {
      query.$text = { $search: keyword };
    }

    // Category Filter
    if (category) {
      query.category = category;
    }

    // Price Range Filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Featured Filter
    if (featured) {
      query.featured = featured === 'true';
    }

    let apiQuery = Product.find(query);

    // Sorting Logic
    if (sort) {
      if (sort === 'price-asc') {
        apiQuery = apiQuery.sort({ price: 1 });
      } else if (sort === 'price-desc') {
        apiQuery = apiQuery.sort({ price: -1 });
      } else if (sort === 'newest') {
        apiQuery = apiQuery.sort({ createdAt: -1 });
      } else if (sort === 'rating') {
        apiQuery = apiQuery.sort({ rating: -1 });
      } else if (sort === 'best-selling') {
        apiQuery = apiQuery.sort({ reviewsCount: -1 }); // proxy for popularity
      }
    } else {
      apiQuery = apiQuery.sort({ createdAt: -1 }); // default newest
    }

    const products = await apiQuery;

    res.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json({
        success: true,
        data: product,
      });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const { name, price, description, images, category, stock, benefits, ingredients, usage, featured } = req.body;

    const uploadedImages = [];
    if (images && images.length > 0) {
      for (const img of images) {
        const url = await uploadToCloudinary(img, 'products');
        uploadedImages.push(url);
      }
    }

    const product = await Product.create({
      name,
      price,
      description,
      images: uploadedImages.length > 0 ? uploadedImages : ['https://images.unsplash.com/photo-1607006342411-92ac19c32721?auto=format&fit=crop&q=80&w=600'],
      category,
      stock: stock || 0,
      benefits: benefits || [],
      ingredients: ingredients || [],
      usage: usage || [],
      featured: featured || false,
    });

    res.status(201).json({
      success: true,
      data: product,
    });

    // Send product launch email in background (non-blocking)
    try {
      const subscribers = await Subscriber.find().select('email').lean();
      const emails = subscribers.map(s => s.email);
      if (emails.length > 0) {
        sendNewProductAnnouncement(product, emails);
      }
    } catch (emailErr) {
      console.error('Failed to trigger background newsletter announcement:', emailErr.message);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  try {
    const { name, price, description, images, category, stock, benefits, ingredients, usage, featured } = req.body;

    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name || product.name;
      product.price = price !== undefined ? price : product.price;
      product.description = description || product.description;
      
      if (images) {
        const uploadedImages = [];
        for (const img of images) {
          const url = await uploadToCloudinary(img, 'products');
          uploadedImages.push(url);
        }
        product.images = uploadedImages;
      }
      
      product.category = category || product.category;
      product.stock = stock !== undefined ? stock : product.stock;
      product.benefits = benefits || product.benefits;
      product.ingredients = ingredients || product.ingredients;
      product.usage = usage || product.usage;
      product.featured = featured !== undefined ? featured : product.featured;

      const updatedProduct = await product.save();

      res.json({
        success: true,
        data: updatedProduct,
      });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await product.deleteOne();
      res.json({
        success: true,
        message: 'Product deleted successfully',
      });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add review to product
// @route   POST /api/products/:id/reviews
// @access  Private
export const submitProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);

    if (product) {
      // Check if user already submitted a review for this product
      const alreadyReviewed = product.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        res.status(400);
        throw new Error('You have already submitted a review for this product');
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      // Add to reviews array
      product.reviews.push(review);

      // Recalculate average rating & counts
      product.reviewsCount = product.reviews.length;
      product.rating = Number(
        (product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length).toFixed(1)
      );

      await product.save();

      res.status(201).json({
        success: true,
        message: 'Review recorded successfully',
        data: product
      });
    } else {
      res.status(404);
      throw new Error('Product not found');
    }
  } catch (error) {
    next(error);
  }
};

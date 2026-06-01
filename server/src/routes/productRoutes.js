import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  submitProductReview
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public catalog lookups
router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct); // Admin only can add products

router.route('/:id')
  .get(getProductById)
  .put(protect, admin, updateProduct) // Admin only can edit products
  .delete(protect, admin, deleteProduct); // Admin only can delete products

// Reviews (protected)
router.route('/:id/reviews')
  .post(protect, submitProductReview);

export default router;

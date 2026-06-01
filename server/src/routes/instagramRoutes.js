import express from 'express';
import {
  getInstagramPosts,
  createInstagramPost,
  updateInstagramPost,
  deleteInstagramPost
} from '../controllers/instagramController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getInstagramPosts)
  .post(protect, admin, createInstagramPost);

router.route('/:id')
  .put(protect, admin, updateInstagramPost)
  .delete(protect, admin, deleteInstagramPost);

export default router;

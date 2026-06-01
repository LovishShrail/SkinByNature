import express from 'express';
import {
  getDashboardAnalytics,
  getAllOrders,
  updateOrderStatus
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply administrative block to all routes in this router
router.use(protect, admin);

router.route('/analytics')
  .get(getDashboardAnalytics);

router.route('/orders')
  .get(getAllOrders);

router.route('/orders/:id/status')
  .put(updateOrderStatus);

export default router;

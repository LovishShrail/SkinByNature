import express from 'express';
import {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  trackGuestOrder
} from '../controllers/orderController.js';
import { protect, optionalProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Order creation & checkups
router.route('/')
  .post(optionalProtect, createOrder); // Guest or registered checkout

router.route('/verify')
  .post(verifyPayment); // Verify Razorpay payments

router.route('/myorders')
  .get(protect, getMyOrders); // Get logged-in user orders

router.route('/track')
  .post(trackGuestOrder); // Guest-tracking query endpoint

router.route('/:id')
  .get(optionalProtect, getOrderById); // View individual invoice details with optional token parsing

export default router;

import dotenv from 'dotenv';
dotenv.config();

import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { sendOrderConfirmationEmail } from '../utils/emailHelper.js';

// Detect mock mode for developers testing without API keys
const isMockMode = (!process.env.RAZORPAY_KEY_ID || 
                    process.env.RAZORPAY_KEY_ID === 'rzp_test_mockkey123' || 
                    process.env.RAZORPAY_KEY_ID.includes('mock')) &&
                   process.env.NODE_ENV !== 'production';

let razorpay = null;
if (!isMockMode) {
  try {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    console.log('Razorpay Real SDK initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Razorpay SDK:', error.message);
  }
} else {
  console.log('Razorpay running in Visual Simulation Sandbox fallback mode.');
}

// @desc    Create a new order (handles Guest & Registered users)
// @route   POST /api/orders
// @access  Public
export const createOrder = async (req, res, next) => {
  try {
    const { products, shippingAddress, paymentMethod, couponCode, guestDetails } = req.body;

    if (!products || products.length === 0) {
      res.status(400);
      throw new Error('No items in the order');
    }

    // 1. Verify items, calculate price, and check inventory
    let computedTotalPrice = 0;
    const validatedProducts = [];

    for (const item of products) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        res.status(404);
        throw new Error(`Product with ID ${item.product} not found`);
      }

      if (dbProduct.stock < item.quantity) {
        res.status(400);
        throw new Error(`Insufficient stock for ${dbProduct.name}. Only ${dbProduct.stock} left.`);
      }

      // Add to running validated total
      computedTotalPrice += dbProduct.price * item.quantity;
      validatedProducts.push({
        product: dbProduct._id,
        quantity: item.quantity,
        price: dbProduct.price, // freeze price at purchase time
      });
    }

    // 2. Validate Coupon Code if applied
    let discountAmount = 0;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && coupon.expiryDate > new Date()) {
        if (coupon.discountPercentage) {
          discountAmount = computedTotalPrice * (coupon.discountPercentage / 100);
        } else if (coupon.discountAmount) {
          discountAmount = Math.min(coupon.discountAmount, computedTotalPrice);
        }
        appliedCoupon = {
          code: coupon.code,
          discountAmount: Math.round(discountAmount),
        };
      }
    }

    // Calculate shipping fee and COD processing charge in backend
    const shippingFee = (computedTotalPrice >= 700 || computedTotalPrice === 0) ? 0 : 79;
    const codCharge = (paymentMethod === 'COD' && computedTotalPrice < 700) ? 49 : 0;

    const finalTotalPrice = Math.max(0, Math.round(computedTotalPrice - discountAmount + shippingFee + codCharge));

    // 3. Setup user context
    const userId = req.user ? req.user._id : null;

    // 4. Atomically update inventory stock, asserting enough is available to prevent concurrent race conditions
    for (const item of validatedProducts) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updatedProduct) {
        // Rollback any stock we decremented before this item in this transaction
        for (const rolledBackItem of validatedProducts) {
          if (rolledBackItem.product.toString() === item.product.toString()) break;
          await Product.findByIdAndUpdate(rolledBackItem.product, {
            $inc: { stock: rolledBackItem.quantity }
          });
        }
        res.status(400);
        throw new Error('Insufficient stock for some products in your cart. Please adjust quantity.');
      }
    }

    // 5. Build order parameters
    const orderData = {
      user: userId,
      guestDetails: !userId ? guestDetails : undefined,
      products: validatedProducts,
      shippingAddress,
      paymentMethod,
      totalPrice: finalTotalPrice,
      couponApplied: appliedCoupon || undefined,
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Pending',
      orderStatus: 'Pending',
    };

    // 6. Save order document locally
    const order = await Order.create(orderData);

    // 7. Handle Razorpay Payment API order creation
    if (paymentMethod === 'Razorpay') {
      if (!isMockMode && razorpay) {
        try {
          const options = {
            amount: Math.round(finalTotalPrice * 100), // paise
            currency: 'INR',
            receipt: `receipt_order_${order._id.toString().substring(0, 10)}`
          };
          const rzpOrder = await razorpay.orders.create(options);
          order.razorpayOrderId = rzpOrder.id;
          await order.save();
        } catch (err) {
          console.error('Razorpay SDK Order API creation failed:', err);
          res.status(500);
          throw new Error(`Razorpay gateway order creation failed: ${err.message}`);
        }
      } else {
        // Fallback visual simulation ID
        order.razorpayOrderId = `order_sbn_${Math.random().toString(36).substring(2, 15)}`;
        await order.save();
      }
    }

    if (paymentMethod === 'COD') {
      const populatedOrder = await Order.findById(order._id)
        .populate('products.product')
        .populate('user', 'name email');
      sendOrderConfirmationEmail(populatedOrder);
    }

    res.status(201).json({
      success: true,
      data: order,
      razorpayKeyId: isMockMode ? 'mock' : process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment status
// @route   POST /api/orders/verify
// @access  Public
export const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayPaymentId, razorpaySignature, razorpayOrderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // 1. If real mode, cryptographically verify HMAC-SHA256 signature
    if (!isMockMode && razorpay) {
      const secret = process.env.RAZORPAY_KEY_SECRET;
      const payloadStr = (razorpayOrderId || order.razorpayOrderId) + '|' + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payloadStr)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        res.status(400);
        throw new Error('Payment signature verification failed. Potential fraudulent transaction.');
      }
    }

    // 2. Mark as Paid and Processing
    order.paymentStatus = 'Paid';
    order.orderStatus = 'Processing';
    order.razorpayPaymentId = razorpayPaymentId;
    if (razorpayOrderId) order.razorpayOrderId = razorpayOrderId;
    
    await order.save();
    await order.populate('products.product');
    await order.populate('user', 'name email');
    
    // Trigger order confirmation email now that payment is secure
    sendOrderConfirmationEmail(order);

    res.json({
      success: true,
      message: 'Payment verified and order updated to Processing',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch orders for the logged-in user
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('products.product').sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch a single order by ID
// @route   GET /api/orders/:id
// @access  Protected (Authenticated buyer or admin, no direct guest lookup to prevent IDOR leaks)
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('products.product');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // 1. Authenticated Admin bypass
    if (req.user && req.user.role === 'admin') {
      return res.json({
        success: true,
        data: order,
      });
    }

    // 2. Secure Registered User ownership validation
    if (order.user) {
      if (!req.user || req.user._id.toString() !== order.user.toString()) {
        res.status(403);
        throw new Error('Not authorized to view this order');
      }
    } else {
      // 3. Guest Order Protection: Prevent IDOR direct retrieval of guest PII
      // Non-admin guest orders should NOT be queryable by arbitrary GET requests
      // guests MUST verify their identity via the POST /api/orders/track query endpoint
      res.status(403);
      throw new Error('Not authorized to view guest orders directly. Please use our secure tracking lookup portal.');
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search guest order for tracking page
// @route   POST /api/orders/track
// @access  Public
export const trackGuestOrder = async (req, res, next) => {
  try {
    const { orderId, emailOrPhone } = req.body;

    if (!orderId || !emailOrPhone) {
      res.status(400);
      throw new Error('Order ID and contact details are required');
    }

    // Sanitize inputs
    const cleanOrderId = orderId.trim().replace(/^#/, '').toLowerCase();
    const cleanContact = emailOrPhone.trim().toLowerCase();

    // Verify valid Mongoose ObjectId to prevent CastError crash (500)
    if (!mongoose.Types.ObjectId.isValid(cleanOrderId)) {
      res.status(400);
      throw new Error('Invalid Order ID format. Please check your order reference ID.');
    }

    const order = await Order.findById(cleanOrderId).populate('products.product').populate('user', 'email phone');
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Extract database stored contact credentials securely with optional chaining and trimming
    const dbEmail = order.user 
      ? (order.user.email ? order.user.email.trim().toLowerCase() : '')
      : (order.guestDetails && order.guestDetails.email ? order.guestDetails.email.trim().toLowerCase() : '');

    const dbPhone = order.user 
      ? (order.user.phone ? order.user.phone.trim() : '')
      : (order.guestDetails && order.guestDetails.phone ? order.guestDetails.phone.trim() : '');

    const isMatched = (dbEmail === cleanContact) || (dbPhone === emailOrPhone.trim());

    if (!isMatched) {
      res.status(403);
      throw new Error('Access denied. The provided contact detail does not match this order.');
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

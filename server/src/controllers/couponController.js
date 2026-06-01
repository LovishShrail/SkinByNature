import Coupon from '../models/Coupon.js';

// @desc    Validate coupon code at checkout
// @route   POST /api/coupons/validate
// @access  Public
export const validateCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;

    if (!code) {
      res.status(400);
      throw new Error('Please enter a coupon code to validate');
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase() });

    if (!coupon) {
      res.status(404);
      throw new Error('Invalid coupon code. Please try another one.');
    }

    if (!coupon.isActive) {
      res.status(400);
      throw new Error('This coupon is no longer active.');
    }

    if (coupon.expiryDate < new Date()) {
      res.status(400);
      throw new Error('This coupon code has expired.');
    }

    res.json({
      success: true,
      message: 'Coupon code applied successfully!',
      data: {
        code: coupon.code,
        discountPercentage: coupon.discountPercentage,
        discountAmount: coupon.discountAmount,
      }
    });
  } catch (error) {
    next(error);
  }
};

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Subscriber from '../models/Subscriber.js';
import { sendWelcomeEmail } from '../utils/emailHelper.js';

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists with this email');
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
    });

    if (user) {
      res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          token: generateToken(user._id),
        },
      });
    } else {
      res.status(400);
      throw new Error('Invalid user data provided');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          addresses: user.addresses,
          token: generateToken(user._id),
        },
      });
    } else {
      res.status(401);
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          addresses: user.addresses,
        },
      });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
          token: generateToken(updatedUser._id),
        },
      });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add address to profile
// @route   POST /api/auth/addresses
// @access  Private
export const addAddress = async (req, res, next) => {
  try {
    const { street, city, state, pincode, isDefault } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // If setting as default, make all other addresses non-default
    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }

    user.addresses.push({
      street,
      city,
      state,
      pincode,
      isDefault: isDefault || user.addresses.length === 0, // force default if first address
    });

    await user.save();

    res.json({
      success: true,
      data: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete address from profile
// @route   DELETE /api/auth/addresses/:id
// @access  Private
export const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const initialLength = user.addresses.length;
    user.addresses = user.addresses.filter(addr => addr._id.toString() !== req.params.id);

    if (user.addresses.length === initialLength) {
      res.status(404);
      throw new Error('Address not found');
    }

    // If we deleted the default, set another address as default
    if (user.addresses.length > 0 && !user.addresses.some(addr => addr.isDefault)) {
      user.addresses[0].isDefault = true;
    }

    await user.save();

    res.json({
      success: true,
      data: user.addresses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Subscribe to the newsletter
// @route   POST /api/auth/subscribe
// @access  Public
export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400);
      throw new Error('Email address is required');
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if email already subscribed
    const existing = await Subscriber.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'You are already a valued member of the Glow Club! 🌿',
        data: existing,
      });
    }

    const subscriber = await Subscriber.create({ email: cleanEmail });

    // Send Welcome Email in background (non-blocking)
    sendWelcomeEmail(cleanEmail);

    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing to our botanical newsletter! 🌱',
      data: subscriber,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unsubscribe from the newsletter
// @route   GET /api/auth/unsubscribe
// @access  Public (Called via link from email)
export const unsubscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.query;

    if (!email) {
      res.status(400);
      return res.send(`
        <div style="background-color: #F8F5EF; font-family: Georgia, serif; color: #1F3A24; text-align: center; padding: 50px 20px; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center;">
          <h2 style="font-style: italic; color: #d97706; margin-bottom: 10px;">Unsubscribe Failed</h2>
          <p style="font-family: Arial, sans-serif; font-size: 14px; color: #2D2D2D;">Invalid or missing email parameter.</p>
        </div>
      `);
    }

    const cleanEmail = email.trim().toLowerCase();
    await Subscriber.findOneAndDelete({ email: cleanEmail });

    // Render a beautifully styled custom luxury botanical success confirmation page
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Unsubscribe Successful - Skin by Nature</title>
        <style>
          body {
            background-color: #F8F5EF;
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            font-family: Georgia, serif;
            color: #1F3A24;
          }
          .card {
            background-color: #ffffff;
            border: 1px solid rgba(31,58,36,0.1);
            border-radius: 24px;
            padding: 40px 30px;
            text-align: center;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 10px 30px rgba(31,58,36,0.05);
          }
          .title {
            font-size: 20px;
            font-weight: bold;
            letter-spacing: 0.2em;
            color: #C8A96B;
            margin-bottom: 25px;
          }
          .icon {
            font-size: 40px;
            color: #1F3A24;
            margin-bottom: 20px;
            opacity: 0.8;
          }
          .heading {
            font-size: 22px;
            font-weight: normal;
            font-style: italic;
            margin: 0 0 15px 0;
          }
          .text {
            font-family: Arial, sans-serif;
            font-size: 13px;
            color: #2D2D2D;
            line-height: 1.6;
            margin: 0 0 25px 0;
            font-weight: 300;
          }
          .btn {
            background-color: #1F3A24;
            color: #F8F5EF;
            text-decoration: none;
            padding: 12px 28px;
            border-radius: 50px;
            display: inline-block;
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            font-family: Georgia, serif;
            transition: all 0.3s ease;
            border: 1px solid #1F3A24;
          }
          .btn:hover {
            background-color: #ffffff;
            color: #1F3A24;
          }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="title">SKIN BY NATURE</div>
          <div class="icon">🌱</div>
          <h2 class="heading">Subscription Cancelled</h2>
          <p class="text">You have been successfully removed from the Glow Club newsletter list. We are sorry to see you go! You can resubscribe at any time from our website footer.</p>
          <a href="${process.env.FRONTEND_URL || 'https://skin-by-nature.vercel.app'}" class="btn">Return to Shop</a>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    next(error);
  }
};

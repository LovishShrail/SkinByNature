import InstagramPost from '../models/InstagramPost.js';
import { uploadToCloudinary } from '../utils/cloudinaryHelper.js';

// @desc    Get all Instagram aesthetic posts
// @route   GET /api/instagram
// @access  Public
export const getInstagramPosts = async (req, res) => {
  try {
    const posts = await InstagramPost.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: posts.length,
      data: posts,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve Instagram posts',
      error: err.message,
    });
  }
};

// @desc    Create a new Instagram aesthetic post
// @route   POST /api/instagram
// @access  Private/Admin
export const createInstagramPost = async (req, res) => {
  try {
    const { image, link, caption } = req.body;

    if (!image || !link || !caption) {
      return res.status(400).json({
        success: false,
        message: 'Please provide image, post link, and caption',
      });
    }

    const uploadedImage = await uploadToCloudinary(image, 'instagram');

    const post = await InstagramPost.create({
      image: uploadedImage,
      link,
      caption,
    });

    res.status(201).json({
      success: true,
      message: 'Instagram aesthetic post added to live feed! 📸✨',
      data: post,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to create Instagram post',
      error: err.message,
    });
  }
};

// @desc    Update an Instagram aesthetic post
// @route   PUT /api/instagram/:id
// @access  Private/Admin
export const updateInstagramPost = async (req, res) => {
  try {
    const { image, link, caption } = req.body;
    let post = await InstagramPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Instagram post not found',
      });
    }

    if (image) {
      post.image = await uploadToCloudinary(image, 'instagram');
    }
    post.link = link || post.link;
    post.caption = caption || post.caption;

    await post.save();

    res.status(200).json({
      success: true,
      message: 'Instagram aesthetic post updated successfully! 📸🔄',
      data: post,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to update Instagram post',
      error: err.message,
    });
  }
};

// @desc    Delete an Instagram aesthetic post
// @route   DELETE /api/instagram/:id
// @access  Private/Admin
export const deleteInstagramPost = async (req, res) => {
  try {
    const post = await InstagramPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Instagram post not found',
      });
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Instagram aesthetic post deleted from feed. 📸🗑️',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete Instagram post',
      error: err.message,
    });
  }
};

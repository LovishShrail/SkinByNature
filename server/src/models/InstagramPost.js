import mongoose from 'mongoose';

const instagramPostSchema = new mongoose.Schema({
  image: {
    type: String,
    required: [true, 'Image URL or Base64 data is required'],
  },
  link: {
    type: String,
    required: [true, 'Instagram post link is required'],
    trim: true,
  },
  caption: {
    type: String,
    required: [true, 'Caption is required'],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const InstagramPost = mongoose.model('InstagramPost', instagramPostSchema);
export default InstagramPost;

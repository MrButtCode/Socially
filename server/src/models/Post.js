import mongoose from 'mongoose';

export const CATEGORIES = ['fashion', 'photography', 'travel', 'lifestyle', 'art', 'technology', 'food'];

const postSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mediaUrl: { type: String, required: true },
    mediaType: { type: String, enum: ['image', 'video'], default: 'image', index: true },
    publicId: { type: String, required: true },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    caption: { type: String, maxlength: 500, default: '' },
    hashtags: { type: [String], default: [], index: true },
    category: { type: String, enum: CATEGORIES, default: 'lifestyle', index: true },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

export default mongoose.model('Post', postSchema);
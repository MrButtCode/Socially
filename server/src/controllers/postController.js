import mongoose from 'mongoose';
import Post, { CATEGORIES } from '../models/Post.js';
import Follow from '../models/Follow.js';
import User from '../models/User.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';
import { uploadMedia, deleteMedia, MAX_VIDEO_SECONDS } from '../services/media.js';

const USER_FIELDS = 'username fullName profilePicture';
const PAGE_SIZE = 10;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const extractTags = (text = '') => [
  ...new Set((text.match(/#([a-zA-Z0-9_]+)/g) || []).map((t) => t.slice(1).toLowerCase())),
];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function withViewerState(posts, userId) {
  const ids = posts.map((p) => p._id);
  const liked = new Set(
    (await Like.find({ user: userId, post: { $in: ids } }).distinct('post')).map(String)
  );
  return posts.map((p) => ({ ...p.toJSON(), likedByMe: liked.has(String(p._id)) }));
}

async function paginate(filter, req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate('user', USER_FIELDS);
  res.json({
    posts: await withViewerState(posts.slice(0, PAGE_SIZE), req.user._id),
    page,
    hasMore: posts.length > PAGE_SIZE,
  });
}

export async function createPost(req, res) {
  if (!req.file) return res.status(400).json({ message: 'An image or video is required' });

  const { caption = '', category = 'lifestyle' } = req.body;
  if (!CATEGORIES.includes(category)) return res.status(400).json({ message: 'Invalid category' });

  const isVideo = req.file.mimetype.startsWith('video/');
  if (!isVideo && req.file.size > MAX_IMAGE_BYTES) {
    return res.status(400).json({ message: 'Images must be under 10 MB' });
  }

  const media = await uploadMedia(req.file);

  if (media.mediaType === 'video' && media.duration > MAX_VIDEO_SECONDS) {
    await deleteMedia(media.publicId, 'video');
    return res.status(400).json({ message: `Videos must be ${MAX_VIDEO_SECONDS} seconds or shorter` });
  }

  const post = await Post.create({
    user: req.user._id,
    ...media,
    caption,
    category,
    hashtags: extractTags(caption),
  });
  await post.populate('user', USER_FIELDS);
  res.status(201).json({ post: { ...post.toJSON(), likedByMe: false } });
}

export async function getFeed(req, res) {
  const followingIds = await Follow.find({ follower: req.user._id }).distinct('following');
  await paginate({ user: { $in: [...followingIds, req.user._id] } }, req, res);
}

export async function getExplore(req, res) {
  const filter = {};
  const { category, q, type } = req.query;
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (type === 'image' || type === 'video') filter.mediaType = type;
  if (q) {
    const term = q.trim();
    filter.$or = term.startsWith('#')
      ? [{ hashtags: term.slice(1).toLowerCase() }]
      : [{ caption: new RegExp(escapeRegex(term), 'i') }, { hashtags: term.toLowerCase() }];
  }
  await paginate(filter, req, res);
}

export async function getReels(req, res) {
  await paginate({ mediaType: 'video' }, req, res);
}

export async function getPost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Post not found' });
  const post = await Post.findById(req.params.id).populate('user', USER_FIELDS);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const [withState] = await withViewerState([post], req.user._id);
  res.json({ post: withState });
}

export async function updatePost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Post not found' });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.user.equals(req.user._id)) return res.status(403).json({ message: 'Not your post' });

  const { caption, category } = req.body;
  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) return res.status(400).json({ message: 'Invalid category' });
    post.category = category;
  }
  if (caption !== undefined) {
    post.caption = caption;
    post.hashtags = extractTags(caption);
  }
  await post.save();
  await post.populate('user', USER_FIELDS);
  const [withState] = await withViewerState([post], req.user._id);
  res.json({ post: withState });
}

export async function deletePost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Post not found' });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.user.equals(req.user._id)) return res.status(403).json({ message: 'Not your post' });

  await post.deleteOne();
  await Promise.all([
    Like.deleteMany({ post: post._id }),
    Comment.deleteMany({ post: post._id }),
    deleteMedia(post.publicId, post.mediaType),
  ]);
  res.json({ message: 'Post deleted' });
}

export async function getUserPosts(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ message: 'User not found' });
  await paginate({ user: user._id }, req, res);
}
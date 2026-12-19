import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import Post, { CATEGORIES } from '../models/Post.js';
import Follow from '../models/Follow.js';
import User from '../models/User.js';

const USER_FIELDS = 'username fullName profilePicture';
const PAGE_SIZE = 10;

const extractTags = (text = '') => [
  ...new Set((text.match(/#([a-zA-Z0-9_]+)/g) || []).map((t) => t.slice(1).toLowerCase())),
];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const removeFile = (imagePath) =>
  fs.unlink(path.join(process.cwd(), imagePath), () => {});

async function paginate(filter, req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const posts = await Post.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate('user', USER_FIELDS);
  res.json({ posts: posts.slice(0, PAGE_SIZE), page, hasMore: posts.length > PAGE_SIZE });
}

export async function createPost(req, res) {
  if (!req.file) return res.status(400).json({ message: 'An image is required' });
  const { caption = '', category = 'lifestyle' } = req.body;
  if (!CATEGORIES.includes(category)) {
    removeFile(`/uploads/${req.file.filename}`);
    return res.status(400).json({ message: 'Invalid category' });
  }
  const post = await Post.create({
    user: req.user._id,
    image: `/uploads/${req.file.filename}`,
    caption,
    category,
    hashtags: extractTags(caption),
  });
  await post.populate('user', USER_FIELDS);
  res.status(201).json({ post });
}

export async function getFeed(req, res) {
  const followingIds = await Follow.find({ follower: req.user._id }).distinct('following');
  await paginate({ user: { $in: [...followingIds, req.user._id] } }, req, res);
}

export async function getExplore(req, res) {
  const filter = {};
  const { category, q } = req.query;
  if (category && CATEGORIES.includes(category)) filter.category = category;
  if (q) {
    const term = q.trim();
    filter.$or = term.startsWith('#')
      ? [{ hashtags: term.slice(1).toLowerCase() }]
      : [{ caption: new RegExp(escapeRegex(term), 'i') }, { hashtags: term.toLowerCase() }];
  }
  await paginate(filter, req, res);
}

export async function getPost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Post not found' });
  const post = await Post.findById(req.params.id).populate('user', USER_FIELDS);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json({ post });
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
  res.json({ post });
}

export async function deletePost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Post not found' });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.user.equals(req.user._id)) return res.status(403).json({ message: 'Not your post' });
  await post.deleteOne();
  removeFile(post.image);
  res.json({ message: 'Post deleted' });
}

export async function getUserPosts(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ message: 'User not found' });
  await paginate({ user: user._id }, req, res);
}
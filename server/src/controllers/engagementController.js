import mongoose from 'mongoose';
import Post from '../models/Post.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';

const USER_FIELDS = 'username fullName profilePicture';
const PAGE_SIZE = 10;

async function findPost(req, res) {
  const { id } = req.params;
  const post = mongoose.isValidObjectId(id) ? await Post.findById(id) : null;
  if (!post) res.status(404).json({ message: 'Post not found' });
  return post;
}

export async function likePost(req, res) {
  const post = await findPost(req, res);
  if (!post) return;
  try {
    await Like.create({ user: req.user._id, post: post._id });
    await Post.updateOne({ _id: post._id }, { $inc: { likesCount: 1 } });
  } catch (err) {
    if (err.code !== 11000) throw err; // already liked: ignore
  }
  const { likesCount } = await Post.findById(post._id).select('likesCount');
  res.json({ liked: true, likesCount });
}

export async function unlikePost(req, res) {
  const post = await findPost(req, res);
  if (!post) return;
  const result = await Like.deleteOne({ user: req.user._id, post: post._id });
  if (result.deletedCount) await Post.updateOne({ _id: post._id }, { $inc: { likesCount: -1 } });
  const { likesCount } = await Post.findById(post._id).select('likesCount');
  res.json({ liked: false, likesCount });
}

export async function getComments(req, res) {
  const post = await findPost(req, res);
  if (!post) return;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const comments = await Comment.find({ post: post._id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate('user', USER_FIELDS);
  res.json({ comments: comments.slice(0, PAGE_SIZE), page, hasMore: comments.length > PAGE_SIZE });
}

export async function addComment(req, res) {
  const post = await findPost(req, res);
  if (!post) return;
  const text = (req.body.text || '').trim();
  if (!text || text.length > 300) {
    return res.status(400).json({ message: 'Comment must be 1-300 characters' });
  }
  const comment = await Comment.create({ user: req.user._id, post: post._id, text });
  await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
  await comment.populate('user', USER_FIELDS);
  res.status(201).json({ comment });
}

export async function deleteComment(req, res) {
  const { id } = req.params;
  const comment = mongoose.isValidObjectId(id) ? await Comment.findById(id) : null;
  if (!comment) return res.status(404).json({ message: 'Comment not found' });

  const post = await Post.findById(comment.post).select('user');
  const isAuthor = comment.user.equals(req.user._id);
  const isPostOwner = post && post.user.equals(req.user._id);
  if (!isAuthor && !isPostOwner) return res.status(403).json({ message: 'Not allowed' });

  await comment.deleteOne();
  await Post.updateOne({ _id: comment.post }, { $inc: { commentsCount: -1 } });
  res.json({ message: 'Comment deleted' });
}
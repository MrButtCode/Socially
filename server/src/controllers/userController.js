import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Follow from '../models/Follow.js';

const USER_FIELDS = 'username fullName profilePicture';
const PAGE_SIZE = 20;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function checkId(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'User not found' });
    return false;
  }
  return true;
}

export async function getProfile(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const [postsCount, followersCount, followingCount, followDoc] = await Promise.all([
    Post.countDocuments({ user: user._id }),
    Follow.countDocuments({ following: user._id }),
    Follow.countDocuments({ follower: user._id }),
    Follow.exists({ follower: req.user._id, following: user._id }),
  ]);

  res.json({
    user: {
      id: user._id,
      username: user.username,
      fullName: user.fullName,
      bio: user.bio,
      profilePicture: user.profilePicture,
      isPrivate: user.isPrivate,
      createdAt: user.createdAt,
      postsCount,
      followersCount,
      followingCount,
      isFollowing: !!followDoc,
      isMe: user._id.equals(req.user._id),
    },
  });
}

export async function updateMe(req, res) {
  const { fullName, bio, isPrivate } = req.body;
  if (fullName !== undefined) {
    if (String(fullName).length > 60) return res.status(400).json({ message: 'Name is too long (max 60)' });
    req.user.fullName = String(fullName).trim();
  }
  if (bio !== undefined) {
    if (String(bio).length > 160) return res.status(400).json({ message: 'Bio is too long (max 160)' });
    req.user.bio = String(bio).trim();
  }
  if (isPrivate !== undefined) req.user.isPrivate = Boolean(isPrivate);
  await req.user.save();

  const u = req.user;
  res.json({
    user: {
      id: u._id, username: u.username, email: u.email, fullName: u.fullName,
      bio: u.bio, role: u.role, profilePicture: u.profilePicture, isPrivate: u.isPrivate,
    },
  });
}

export async function searchUsers(req, res) {
  const q = (req.query.q || '').trim();
  if (!q) return res.json({ users: [] });
  const rx = new RegExp(escapeRegex(q), 'i');
  const users = await User.find({ $or: [{ username: rx }, { fullName: rx }] })
    .select(USER_FIELDS)
    .limit(10);
  res.json({ users });
}

export async function getSuggestions(req, res) {
  const followingIds = await Follow.find({ follower: req.user._id }).distinct('following');
  const users = await User.aggregate([
    { $match: { _id: { $nin: [...followingIds, req.user._id] } } },
    { $sample: { size: 5 } },
    { $project: { username: 1, fullName: 1, profilePicture: 1 } },
  ]);
  res.json({ users });
}

export async function followUser(req, res) {
  if (!checkId(req, res)) return;
  const { id } = req.params;
  if (req.user._id.equals(id)) return res.status(400).json({ message: 'You cannot follow yourself' });
  if (!(await User.exists({ _id: id }))) return res.status(404).json({ message: 'User not found' });

  try {
    await Follow.create({ follower: req.user._id, following: id });
  } catch (err) {
    if (err.code !== 11000) throw err; // already following: ignore
  }
  const followersCount = await Follow.countDocuments({ following: id });
  res.json({ following: true, followersCount });
}

export async function unfollowUser(req, res) {
  if (!checkId(req, res)) return;
  const { id } = req.params;
  await Follow.deleteOne({ follower: req.user._id, following: id });
  const followersCount = await Follow.countDocuments({ following: id });
  res.json({ following: false, followersCount });
}

async function listFollows(req, res, mine, other) {
  if (!checkId(req, res)) return;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const rows = await Follow.find({ [mine]: req.params.id })
    .sort({ createdAt: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate(other, USER_FIELDS);
  res.json({
    users: rows.slice(0, PAGE_SIZE).map((r) => r[other]),
    page,
    hasMore: rows.length > PAGE_SIZE,
  });
}

export const getFollowers = (req, res) => listFollows(req, res, 'following', 'follower');
export const getFollowing = (req, res) => listFollows(req, res, 'follower', 'following');
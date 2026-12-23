import { Router } from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

const router = Router();
router.use(protect);

// one row per person you've talked to, newest first
router.get('/', async (req, res) => {
  const me = req.user._id;
  const rows = await Message.aggregate([
    { $match: { $or: [{ from: me }, { to: me }] } },
    { $sort: { createdAt: -1 } },
    { $group: { _id: { $cond: [{ $eq: ['$from', me] }, '$to', '$from'] }, text: { $first: '$text' }, at: { $first: '$createdAt' } } },
    { $sort: { at: -1 } },
    { $limit: 30 },
  ]);
  const users = await User.find({ _id: { $in: rows.map((r) => r._id) } }).select('username fullName profilePicture').lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));
  res.json({ conversations: rows.filter((r) => byId.has(String(r._id))).map((r) => ({ user: byId.get(String(r._id)), text: r.text, at: r.at })) });
});

router.param('userId', async (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id) || req.user._id.equals(id) || !(await User.exists({ _id: id })))
    return res.status(404).json({ message: 'User not found' });
  next();
});

router.get('/:userId', async (req, res) => {
  const me = req.user._id, other = req.params.userId;
  const messages = await Message.find({ $or: [{ from: me, to: other }, { from: other, to: me }] })
    .sort({ createdAt: -1 }).limit(100);
  res.json({ messages: messages.reverse() });
});

router.post('/:userId', async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 1000) return res.status(400).json({ message: 'Message must be 1-1000 characters' });
  const message = await Message.create({ from: req.user._id, to: req.params.userId, text });
  res.status(201).json({ message });
});

export default router;

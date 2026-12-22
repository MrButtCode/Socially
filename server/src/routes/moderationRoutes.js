import { Router } from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { Report, Log, Guideline } from '../models/Moderation.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import { deleteMedia } from '../services/media.js';

const models = { post: Post, comment: Comment, user: User };
const DEFAULT = 'Be respectful. No harassment, hate speech, nudity, violence or spam. Only post content you have the right to share.';
const router = Router();
router.use(protect);
const admin = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admins only' }));

router.get('/guidelines', async (req, res) => res.json({ text: (await Guideline.findOne())?.text || DEFAULT }));

router.post('/reports', async (req, res) => {
  const { targetType, targetId, reason } = req.body || {};
  if (!Object.hasOwn(models, targetType) || !mongoose.isValidObjectId(targetId) || !String(reason || '').trim())
    return res.status(400).json({ message: 'Invalid report' });
  if (!(await models[targetType].exists({ _id: targetId }))) return res.status(404).json({ message: 'Not found' });
  try {
    await Report.create({ reporter: req.user._id, targetType, targetId, reason: String(reason).trim().slice(0, 300) });
  } catch (err) { if (err.code !== 11000) throw err; }
  res.status(201).json({ message: 'Report sent' });
});

router.put('/guidelines', admin, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 5000) return res.status(400).json({ message: '1-5000 characters' });
  await Guideline.findOneAndUpdate({}, { text }, { upsert: true });
  await Log.create({ admin: req.user._id, action: 'updated guidelines' });
  res.json({ text });
});

router.get('/admin/overview', admin, async (req, res) => {
  const [users, posts, comments, rows, log, suspended] = await Promise.all([
    User.countDocuments(), Post.countDocuments(), Comment.countDocuments(),
    Report.find({ status: 'open' }).sort({ createdAt: 1 }).limit(50).populate('reporter', 'username').lean(),
    Log.find().sort({ createdAt: -1 }).limit(20).populate('admin', 'username'),
    User.find({ suspended: true }).select('username'),
  ]);
  const reports = await Promise.all(rows.map(async (r) => ({ ...r, target: await models[r.targetType].findById(r.targetId) })));
  res.json({ stats: { users, posts, comments, openReports: await Report.countDocuments({ status: 'open' }) }, reports, log, suspended });
});

// action: dismiss | remove (delete post/comment) | suspend (the account behind it)
router.post('/admin/reports/:id', admin, async (req, res) => {
  const report = mongoose.isValidObjectId(req.params.id) && (await Report.findById(req.params.id));
  if (!report) return res.status(404).json({ message: 'Report not found' });
  const { action } = req.body || {};
  const target = await models[report.targetType].findById(report.targetId);
  if (action === 'remove' && report.targetType !== 'user') {
    if (target) {
      await target.deleteOne();
      if (report.targetType === 'post') {
        await Promise.all([Like.deleteMany({ post: target._id }), Comment.deleteMany({ post: target._id }), deleteMedia(target.publicId, target.mediaType)]);
      } else await Post.updateOne({ _id: target.post }, { $inc: { commentsCount: -1 } });
    }
  } else if (action === 'suspend') {
    const user = report.targetType === 'user' ? target : target && (await User.findById(target.user));
    if (!user || user.role === 'admin') return res.status(400).json({ message: 'Cannot suspend this account' });
    await User.updateOne({ _id: user._id }, { suspended: true });
  } else if (action !== 'dismiss') return res.status(400).json({ message: 'Invalid action' });
  await Report.updateMany({ targetId: report.targetId, status: 'open' }, { status: action === 'dismiss' ? 'dismissed' : 'actioned' });
  await Log.create({ admin: req.user._id, action: `${action} ${report.targetType}`, targetId: report.targetId });
  res.json({ message: 'Done' });
});

router.post('/admin/users/:id/restore', admin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'User not found' });
  await User.updateOne({ _id: req.params.id }, { suspended: false });
  await Log.create({ admin: req.user._id, action: 'restored user', targetId: req.params.id });
  res.json({ message: 'Restored' });
});
export default router;

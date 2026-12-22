import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({
  id: u._id,
  username: u.username,
  fullName: u.fullName,
  email: u.email,
  profilePicture: u.profilePicture,
  bio: u.bio,
  isPrivate: u.isPrivate, role: u.role,
  createdAt: u.createdAt,
});

export async function register(req, res, next) {
  try {
    const { username, fullName, email, password } = req.body;
    const exists = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
    });
    if (exists) return res.status(409).json({ message: 'Email or username already in use' });

    const user = await User.create({ username, fullName, email, password });
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.suspended) return res.status(403).json({ message: 'Your account is suspended for breaking the community guidelines' });
    res.json({ token: signToken(user._id), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export const me = (req, res) => res.json({ user: publicUser(req.user) });
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import { connectDB } from './config/db.js';
await connectDB();
const r = await User.updateOne({ email: process.argv[2] }, { role: 'admin' });
console.log(r.matchedCount ? 'Now an admin' : 'No user with that email');
await mongoose.disconnect();

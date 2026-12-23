import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import moderationRoutes from './routes/moderationRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import userRoutes from './routes/userRoutes.js';
import commentRoutes from './routes/commentRoutes.js';

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);
app.use('/api/comments', commentRoutes);

app.use('/api/messages', messageRoutes);
app.use('/api', moderationRoutes);

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'File must be under 50 MB' });
  if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ message: 'Send the file in a form field named "media"' });
  if (err.message?.startsWith('Only JPG')) return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

export default app;
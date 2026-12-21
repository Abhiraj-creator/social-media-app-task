import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true }));
app.use(express.json({ limit: '8mb' }));

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true });

const commentSchema = new mongoose.Schema({
  username: { type: String, required: true },
  text: { type: String, required: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema({
  username: { type: String, required: true },
  authorName: { type: String, required: true },
  text: { type: String, default: '', maxlength: 2000 },
  image: { type: String, default: '' },
  likes: { type: [String], default: [] },
  comments: { type: [commentSchema], default: [] },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);
const tokenFor = user => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const requireUser = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ message: 'Sign in to continue' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.id).select('-passwordHash');
    if (!req.user) return res.status(401).json({ message: 'Account not found' });
    next();
  } catch {
    res.status(401).json({ message: 'Your session has expired. Sign in again.' });
  }
};

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || (password || '').length < 8) {
      return res.status(400).json({ message: 'Add your name, a valid email, and a password of at least 8 characters' });
    }
    const user = await User.create({ name: name.trim(), email, passwordHash: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: tokenFor(user), user: { id: user.id, name: user.name, username: user.email.split('@')[0] } });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({ message: error.code === 11000 ? 'An account with this email already exists' : 'Could not create account' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user || !await bcrypt.compare(req.body.password || '', user.passwordHash)) return res.status(401).json({ message: 'Email or password is incorrect' });
  res.json({ token: tokenFor(user), user: { id: user.id, name: user.name, username: user.email.split('@')[0] } });
});

app.get('/api/auth/me', requireUser, (req, res) => res.json({ id: req.user.id, name: req.user.name, username: req.user.email.split('@')[0] }));
app.get('/api/posts', async (_req, res) => res.json(await Post.find().sort({ createdAt: -1 }).limit(50).lean()));
app.post('/api/posts', requireUser, async (req, res) => {
  const { text = '', image = '' } = req.body;
  if (!text.trim() && !image) return res.status(400).json({ message: 'Write something or add an image' });
  if (text.length > 2000 || (image && !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(image))) return res.status(400).json({ message: 'Post content or image is not valid' });
  res.status(201).json(await Post.create({ username: req.user.email.split('@')[0], authorName: req.user.name, text: text.trim(), image }));
});
app.post('/api/posts/:id/like', requireUser, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  const username = req.user.email.split('@')[0];
  post.likes = post.likes.includes(username) ? post.likes.filter(name => name !== username) : [...post.likes, username];
  await post.save();
  res.json(post);
});
app.post('/api/posts/:id/comments', requireUser, async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text || text.length > 1000) return res.status(400).json({ message: 'Comment must be between 1 and 1000 characters' });
  const post = await Post.findByIdAndUpdate(req.params.id, { $push: { comments: { username: req.user.email.split('@')[0], text } } }, { new: true });
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
});

const port = process.env.PORT || 4000;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskplanet-social')
  .then(() => app.listen(port, () => console.log(`Social API listening on ${port}`)))
  .catch(error => { console.error('MongoDB connection failed:', error.message); process.exit(1); });

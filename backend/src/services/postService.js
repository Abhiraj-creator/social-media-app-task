import { Post } from '../models/Post.js';

const usernameOf = user => user.email.split('@')[0];

export const listPosts = () => Post.find().sort({ createdAt: -1 }).limit(50).lean();

export async function createPost(user, { text = '', image = '' }) {
  if (!text.trim() && !image) {
    const error = new Error('Write something or add an image');
    error.status = 400;
    throw error;
  }
  if (text.length > 2000 || (image && !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(image))) {
    const error = new Error('Post content or image is not valid');
    error.status = 400;
    throw error;
  }
  return Post.create({ username: usernameOf(user), authorName: user.name, text: text.trim(), image });
}

export async function togglePostLike(id, user) {
  const post = await Post.findById(id);
  if (!post) return null;
  const username = usernameOf(user);
  post.likes = post.likes.includes(username) ? post.likes.filter(name => name !== username) : [...post.likes, username];
  await post.save();
  return post;
}

export async function addPostComment(id, user, text) {
  const comment = (text || '').trim();
  if (!comment || comment.length > 1000) {
    const error = new Error('Comment must be between 1 and 1000 characters');
    error.status = 400;
    throw error;
  }
  return Post.findByIdAndUpdate(id, { $push: { comments: { username: usernameOf(user), text: comment } } }, { new: true });
}

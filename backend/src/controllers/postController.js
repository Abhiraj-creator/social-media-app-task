import { addPostComment, createPost, listPosts, togglePostLike } from '../services/postService.js';

export async function getPosts(_req, res) {
  res.json(await listPosts());
}

export async function publishPost(req, res) {
  res.status(201).json(await createPost(req.user, req.body));
}

export async function likePost(req, res) {
  const post = await togglePostLike(req.params.id, req.user);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
}

export async function commentOnPost(req, res) {
  const post = await addPostComment(req.params.id, req.user, req.body.text);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json(post);
}

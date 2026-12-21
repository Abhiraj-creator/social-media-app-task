import { useState } from 'react';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { Button, Card } from '../../../shared/components/ui.jsx';
import Avatar from './Avatar.jsx';

function relativeTime(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function PostCard({ post, user, onLike, onComment }) {
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const liked = Boolean(user && post.likes.includes(user.username));

  const submitComment = async event => {
    event.preventDefault();
    if (!text.trim()) return;
    setError('');
    try { await onComment(post._id, text); setText(''); }
    catch (failure) { setError(failure.message); }
  };

  return <Card className="post-card">
    <div className="post-header"><Avatar name={post.authorName || post.username} /><div className="post-author"><strong>{post.authorName || post.username}</strong><span>@{post.username} · {relativeTime(post.createdAt)}</span></div></div>
    {post.text && <p className="post-text">{post.text}</p>}
    {post.image && <img className="post-image" src={post.image} alt="Post attachment" />}
    <div className="post-actions"><button className={`post-action ${liked ? 'liked' : ''}`} onClick={() => onLike(post._id)} aria-label={liked ? 'Unlike post' : 'Like post'}><Heart size={19} fill={liked ? 'currentColor' : 'none'} /><span>{post.likes.length}</span></button><button className="post-action" onClick={() => setShowComments(value => !value)} aria-expanded={showComments}><MessageCircle size={19} /><span>{post.comments.length}</span><span className="comment-label">Comments</span></button></div>
    {showComments && <div className="comments-area">{post.comments.map(comment => <div className="comment" key={comment._id}><Avatar name={comment.username} size="small" /><p><strong>@{comment.username}</strong> {comment.text}</p></div>)}{error && <p className="form-error" role="alert">{error}</p>}<form className="comment-compose" onSubmit={submitComment}><input value={text} onChange={event => setText(event.target.value)} maxLength={1000} placeholder="Write a comment" aria-label="Write a comment" /><Button type="submit" size="small" variant="ghost" disabled={!text.trim()} aria-label="Send comment"><Send size={16} /></Button></form></div>}
  </Card>;
}

import { useState } from 'react';
import { Heart, ImageIcon, MessageCircle, Send } from 'lucide-react';
import { Badge } from '../../../shared/components/ui/badge';
import { Button } from '../../../shared/components/ui/button';
import { Card, CardContent, CardHeader } from '../../../shared/components/ui/card';
import { Input } from '../../../shared/components/ui/input';
import { Separator } from '../../../shared/components/ui/separator';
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

  return <Card className="gap-0 overflow-hidden rounded-2xl border-border bg-card py-0 shadow-sm">
    <CardHeader className="flex flex-row items-center gap-3 px-5 pb-3 pt-5">
      <Avatar name={post.authorName || post.username} size="large" />
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{post.authorName || post.username}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">@{post.username} <span className="px-1">·</span> {relativeTime(post.createdAt)}</p></div>
      {post.image && <Badge variant="secondary" className="shrink-0 gap-1 text-muted-foreground"><ImageIcon /> Photo</Badge>}
    </CardHeader>
    <CardContent className="px-5 pb-4">
      {post.text && <p className="whitespace-pre-wrap break-words text-[15px] leading-6">{post.text}</p>}
      {post.image && <img className="mt-4 max-h-[480px] w-full rounded-xl border border-border object-cover" src={post.image} alt="Post attachment" />}
      <Separator className="my-4" />
      <div className="flex items-center gap-2"><Button variant={liked ? 'secondary' : 'ghost'} size="sm" className={liked ? 'text-rose-600 hover:text-rose-700' : 'text-muted-foreground'} onClick={() => onLike(post._id)} aria-label={liked ? 'Unlike post' : 'Like post'}><Heart className={liked ? 'fill-current' : ''} /> {post.likes.length} <span className="sr-only">likes</span></Button><Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setShowComments(value => !value)} aria-expanded={showComments}><MessageCircle /> {post.comments.length} <span>Comments</span></Button></div>
      {showComments && <div className="mt-3 space-y-3 border-t border-border pt-3">{post.comments.map(comment => <div className="flex items-start gap-2.5" key={comment._id}><Avatar name={comment.username} size="small" /><p className="min-w-0 flex-1 text-sm leading-5 text-muted-foreground"><span className="mr-1 font-medium text-foreground">@{comment.username}</span>{comment.text}</p></div>)}{error && <p className="text-sm text-destructive" role="alert">{error}</p>}<form className="flex items-center gap-2" onSubmit={submitComment}><Input value={text} onChange={event => setText(event.target.value)} maxLength={1000} placeholder="Write a comment" aria-label="Write a comment" /><Button type="submit" size="icon" variant="secondary" disabled={!text.trim()} aria-label="Send comment"><Send /></Button></form></div>}
    </CardContent>
  </Card>;
}

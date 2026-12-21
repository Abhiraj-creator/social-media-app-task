import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Check, ChevronDown, CircleDollarSign, Compass, Heart, ImagePlus, LogIn, MessageCircle, Moon, MoreHorizontal, Plus, Search, Send, Share2, ShieldCheck, Sparkles, Sun, Users, X } from 'lucide-react';
import { Button, Card, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from './components/ui.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const samplePosts = [
  { _id: 'sample-1', username: 'omprakash52', authorName: 'Om Prakash Dubey', text: 'Good morning', likes: [], comments: [], createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString() },
  { _id: 'sample-2', username: 'javeednadir', authorName: 'Javeed Nadir Saved', text: 'A small step forward is still progress. Wishing everyone a focused and positive day.', likes: ['omprakash52', 'mira'], comments: [{ username: 'mira', text: 'Needed this reminder today.' }], createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
  { _id: 'sample-3', username: 'mira.s', authorName: 'Mira Sharma', text: 'Finished my tasks for the day and found a little time to enjoy the sunset.', likes: ['javeednadir', 'arjun', 'nisha'], comments: [], createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
];

function Avatar({ name = 'Guest', size = 'normal', online = false }) {
  const initials = name.split(/[ .]/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'G';
  const backgrounds = ['#c8ded7', '#d9d1c4', '#d4ddeb', '#ead3c9'];
  const color = backgrounds[(name.charCodeAt(0) || 0) % backgrounds.length];
  return <span className={`avatar avatar-${size}`} style={{ '--avatar-bg': color }} aria-label={name}>{initials}{online && <i />}</span>;
}

function relativeTime(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function App() {
  const [posts, setPosts] = useState(samplePosts);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tp-token') || '');
  const [tab, setTab] = useState('all');
  const [sort, setSort] = useState('All posts');
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [image, setImage] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState('');
  const [commentDraft, setCommentDraft] = useState({});
  const [dark, setDark] = useState(false);
  const fileRef = useRef(null);

  const request = async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  };

  const refreshPosts = async () => {
    try { const data = await request('/posts'); if (data.length) setPosts(data); } catch { /* The preview feed remains available while the API is offline. */ }
  };

  useEffect(() => { refreshPosts(); }, []);
  useEffect(() => {
    if (!token) return;
    request('/auth/me').then(setUser).catch(() => { localStorage.removeItem('tp-token'); setToken(''); setUser(null); });
  }, [token]);

  const visiblePosts = useMemo(() => {
    let result = posts.filter(post => `${post.authorName} ${post.username} ${post.text}`.toLowerCase().includes(query.toLowerCase()));
    if (tab === 'following' && user) result = result.filter(post => post.username === user.username || post.username === 'javeednadir');
    if (sort === 'Most liked') result = [...result].sort((a, b) => b.likes.length - a.likes.length);
    if (sort === 'Most commented') result = [...result].sort((a, b) => b.comments.length - a.comments.length);
    return result;
  }, [posts, query, sort, tab, user]);

  const openAuth = mode => { setAuthMode(mode); setAuthError(''); setAuthOpen(true); };
  const authenticate = async event => {
    event.preventDefault(); setAuthError(''); setLoading(true);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const result = await request(`/auth/${authMode}`, { method: 'POST', body: JSON.stringify(values) });
      localStorage.setItem('tp-token', result.token); setToken(result.token); setUser(result.user); setAuthOpen(false);
    } catch (error) { setAuthError(error.message); }
    finally { setLoading(false); }
  };

  const publish = async () => {
    if (!draft.trim() && !image) return;
    if (!token) return openAuth('login');
    setLoading(true);
    try {
      const post = await request('/posts', { method: 'POST', body: JSON.stringify({ text: draft, image }) });
      setPosts(current => [post, ...current]); setDraft(''); setImage('');
    } catch (error) { setAuthError(error.message); }
    finally { setLoading(false); }
  };

  const toggleLike = async post => {
    if (!token) return openAuth('login');
    try { const updated = await request(`/posts/${post._id}/like`, { method: 'POST' }); setPosts(current => current.map(item => item._id === updated._id ? updated : item)); }
    catch (error) { setAuthError(error.message); }
  };

  const addComment = async post => {
    const text = commentDraft[post._id]?.trim();
    if (!text) return;
    if (!token) return openAuth('login');
    try { const updated = await request(`/posts/${post._id}/comments`, { method: 'POST', body: JSON.stringify({ text }) }); setPosts(current => current.map(item => item._id === updated._id ? updated : item)); setCommentDraft(current => ({ ...current, [post._id]: '' })); }
    catch (error) { setAuthError(error.message); }
  };

  return <div className={`app ${dark ? 'theme-dark' : ''}`}>
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#feed" aria-label="TaskPlanet home"><span className="brand-mark"><Compass size={20} strokeWidth={1.7} /></span><span>taskplanet</span></a>
        <div className="top-title">Social</div>
        <div className="top-actions">
          <div className="points"><Sparkles size={14} /><span>58</span><ChevronDown size={13} /></div>
          <div className="balance"><CircleDollarSign size={16} /><span>₹0.00</span></div>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={() => setDark(value => !value)}>{dark ? <Sun size={19} /> : <Moon size={19} />}</Button>
          {user ? <button className="profile-button" onClick={() => { localStorage.removeItem('tp-token'); setToken(''); setUser(null); }} title="Sign out"><Avatar name={user.name} online /></button> : <Button variant="outline" size="small" onClick={() => openAuth('login')}><LogIn size={15} /> Sign in</Button>}
        </div>
      </div>
    </header>

    <div className="page-shell">
      <aside className="left-rail">
        <div className="rail-profile"><Avatar name={user?.name || 'TaskPlanet'} size="large" online /><div><strong>{user?.name || 'Your community'}</strong><span>{user ? `@${user.username}` : 'Share a little every day'}</span></div></div>
        <nav className="rail-nav" aria-label="Main navigation">
          <a href="#feed" className="nav-row"><Compass size={18} /> Discover</a>
          <a href="#composer" className="nav-row nav-active"><Users size={18} /> Social <span className="nav-dot" /></a>
          <a href="#rewards" className="nav-row"><Sparkles size={18} /> Daily rewards</a>
        </nav>
        <div className="rail-bottom"><div className="small-rule" /><p>Make today count.</p><span>Good things grow when shared.</span></div>
      </aside>

      <main className="feed-column" id="feed">
        <div className="mobile-heading"><div><span className="eyebrow">Community</span><h1>Social</h1></div><button className="icon-button" aria-label="Notifications"><Bell size={19} /></button></div>
        <div className="search-row"><label className="search-field"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search people and posts" aria-label="Search people and posts" />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}</label><button className="search-icon" aria-label="Search"><Search size={19} /></button><Avatar name={user?.name || 'Guest'} size="medium" online /></div>

        <Card className="rewards-card" id="rewards">
          <div className="rewards-head"><div className="reward-emblem"><Sparkles size={19} /></div><div><h2>Daily social rewards</h2><p>Share and connect to earn bonus points</p></div><span className="points-left">+175 <small>pts left</small></span></div>
          <div className="reward-items"><div className="reward-item first-reward"><span className="reward-icon reward-orange"><Plus size={18} /></span><div><strong>Your first post</strong><span>Share a post today</span></div><span className="reward-value">+100 pts</span><ChevronDown className="reward-arrow" size={16} /></div><div className="reward-item"><span className="reward-icon reward-blue"><Heart size={18} /></span><div><strong>Like & comment</strong><span>Interact with the community</span></div><span className="reward-count">0 / 15</span></div><div className="progress-track"><span /></div></div>
        </Card>

        <Card className="composer-card" id="composer">
          <div className="composer-title-row"><div><span className="eyebrow">Say something</span><h2>Create a post</h2></div><div className="segmented"><button className={tab === 'all' ? 'segment-active' : ''} onClick={() => setTab('all')}>All posts</button><button className={tab === 'following' ? 'segment-active' : ''} onClick={() => setTab('following')}>Following</button></div></div>
          <div className="reward-note"><Sparkles size={15} /><span>Your first post today earns <strong>+100 points</strong></span></div>
          <div className="composer-body"><Avatar name={user?.name || 'Guest'} /><textarea value={draft} onChange={event => setDraft(event.target.value)} placeholder="What's on your mind?" aria-label="Post text" maxLength={2000} /></div>
          {image && <div className="image-preview"><img src={image} alt="Selected post" /><button onClick={() => setImage('')} aria-label="Remove image"><X size={16} /></button></div>}
          <div className="composer-actions"><div className="composer-tools"><button onClick={() => fileRef.current?.click()} aria-label="Add image"><ImagePlus size={19} /><span>Photo</span></button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={event => { const file = event.target.files?.[0]; if (file && file.size <= 5 * 1024 * 1024) { const reader = new FileReader(); reader.onload = () => setImage(reader.result); reader.readAsDataURL(file); } }} /><button onClick={() => { setDraft(value => value + (value ? ' ' : '') + '🙂'); }} aria-label="Add feeling"><span className="smile-icon">☺</span><span>Feeling</span></button><button onClick={() => openAuth('login')} aria-label="Promote post"><Sparkles size={18} /><span>Promote</span></button></div><Button onClick={publish} disabled={loading || (!draft.trim() && !image)}>{loading ? 'Posting…' : 'Post'}<Send size={15} /></Button></div>
        </Card>

        <div className="feed-toolbar"><div className="feed-tabs"><button className={sort === 'All posts' ? 'feed-tab-active' : ''} onClick={() => setSort('All posts')}>All posts</button><button className={sort === 'Most liked' ? 'feed-tab-active' : ''} onClick={() => setSort('Most liked')}>Most liked</button><button className={sort === 'Most commented' ? 'feed-tab-active' : ''} onClick={() => setSort('Most commented')}>Most discussed</button></div><span className="post-total">{visiblePosts.length} posts</span></div>

        <div className="post-list">{visiblePosts.length ? visiblePosts.map(post => <Card className="post-card" key={post._id}>
          <div className="post-header"><Avatar name={post.authorName || post.username} /><div className="post-author"><div className="author-line"><strong>{post.authorName || post.username}</strong><span className="tier"><ShieldCheck size={12} /> Bronze</span></div><span>@{post.username} <i>·</i> {relativeTime(post.createdAt)}</span></div><button className="more-button" aria-label="More options"><MoreHorizontal size={20} /></button></div>
          {post.text && <p className="post-text">{post.text}</p>}{post.image && <img className="post-image" src={post.image} alt="Post attachment" />}
          <div className="post-reward"><Sparkles size={14} /><span>Like and comment to earn <strong>+5 pts</strong></span><small>15 left today</small></div>
          <div className="post-actions"><button className={`post-action ${user && post.likes.includes(user.username) ? 'liked' : ''}`} onClick={() => toggleLike(post)}><Heart size={19} fill={user && post.likes.includes(user.username) ? 'currentColor' : 'none'} /><span>{post.likes.length}</span></button><button className="post-action" onClick={() => setCommentsOpen(commentsOpen === post._id ? '' : post._id)}><MessageCircle size={19} /><span>{post.comments.length}</span></button><button className="post-action share-action" onClick={() => navigator.clipboard?.writeText(`${location.origin}/post/${post._id}`)}><Share2 size={18} /><span>Share</span></button></div>
          {commentsOpen === post._id && <div className="comments-area">{post.comments.map((comment, index) => <div className="comment" key={comment._id || index}><Avatar name={comment.username} size="small" /><p><strong>@{comment.username}</strong> {comment.text}</p></div>)}<div className="comment-compose"><input value={commentDraft[post._id] || ''} onChange={event => setCommentDraft(current => ({ ...current, [post._id]: event.target.value }))} onKeyDown={event => event.key === 'Enter' && addComment(post)} placeholder="Write a comment" aria-label="Write a comment" /><Button size="small" variant="ghost" onClick={() => addComment(post)} aria-label="Send comment"><Send size={16} /></Button></div></div>}
        </Card>) : <Card className="empty-card"><div className="empty-mark"><Search size={20} /></div><h3>No posts found</h3><p>Try another search or check back later.</p></Card>}</div>
        <footer className="feed-footer">A small corner of TaskPlanet <span>·</span> Made for sharing</footer>
      </main>

      <aside className="right-rail">
        <Card className="side-card inspiration-card"><span className="side-kicker"><Sparkles size={14} /> A little inspiration</span><blockquote>“Great things are done by a series of small things brought together.”</blockquote><span className="quote-author">Vincent van Gogh</span></Card>
        <Card className="side-card community-card"><div className="side-card-head"><div><span className="eyebrow">The community</span><h3>Make a connection</h3></div><Users size={18} /></div><div className="community-person"><Avatar name="Javeed Nadir" /><div><strong>Javeed Nadir</strong><span>Always sharing good ideas</span></div><button aria-label="Follow Javeed"><Plus size={16} /></button></div><div className="community-person"><Avatar name="Mira Sharma" /><div><strong>Mira Sharma</strong><span>Here for the little wins</span></div><button aria-label="Follow Mira"><Plus size={16} /></button></div><button className="community-link">Explore the community <span>→</span></button></Card>
        <div className="right-links"><a href="#terms">About</a><a href="#guidelines">Community guidelines</a><a href="#help">Help</a><span>© 2026 TaskPlanet</span></div>
      </aside>
    </div>

    <nav className="mobile-nav" aria-label="Mobile navigation"><a href="#feed" className="mobile-nav-active"><Compass size={18} /><span>Home</span></a><a href="#rewards"><Sparkles size={18} /><span>Rewards</span></a><a href="#composer" className="mobile-create"><Plus size={20} /><span>Post</span></a><a href="#feed"><Users size={18} /><span>Social</span></a><button onClick={() => user ? (localStorage.removeItem('tp-token'), setToken(''), setUser(null)) : openAuth('login')}><Avatar name={user?.name || 'Guest'} size="small" /><span>{user ? 'Profile' : 'Sign in'}</span></button></nav>

    <DialogRoot open={authOpen} onOpenChange={setAuthOpen}><DialogPortal><DialogOverlay /><DialogContent><div className="auth-top"><span className="auth-mark"><Compass size={19} /></span><DialogClose className="dialog-close" aria-label="Close"><X size={18} /></DialogClose></div><DialogTitle>{authMode === 'login' ? 'Welcome back' : 'Join the community'}</DialogTitle><DialogDescription>{authMode === 'login' ? 'Sign in to share a post and join the conversation.' : 'Create an account to share moments with the community.'}</DialogDescription><form className="auth-form" onSubmit={authenticate}>{authMode === 'signup' && <label>Your name<input name="name" placeholder="Name" autoComplete="name" required /></label>}<label>Email<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label><label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength={8} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} required /></label>{authError && <p className="form-error">{authError}</p>}<Button type="submit" disabled={loading}>{loading ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</Button></form><div className="auth-switch">{authMode === 'login' ? 'New to TaskPlanet?' : 'Already have an account?'} <button onClick={() => { setAuthError(''); setAuthMode(authMode === 'login' ? 'signup' : 'login'); }}>{authMode === 'login' ? 'Create an account' : 'Sign in'}</button></div></DialogContent></DialogPortal></DialogRoot>
  </div>;
}

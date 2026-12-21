import { useMemo, useState } from 'react';
import { Compass, LogIn, Moon, Search, Sun, Users } from 'lucide-react';
import { Button, Card } from '../../../shared/components/ui.jsx';
import { useAuth } from '../../auth/hooks/useAuth.js';
import AuthDialog from '../../auth/components/AuthDialog.jsx';
import Avatar from '../components/Avatar.jsx';
import PostCard from '../components/PostCard.jsx';
import PostComposer from '../components/PostComposer.jsx';
import { useFeed } from '../hooks/useFeed.js';
import '../styles.css';

export default function SocialPage() {
  const { user, token, signOut } = useAuth();
  const { posts, loading, error, refresh, publish, like, comment } = useFeed();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('Recent');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [actionError, setActionError] = useState('');
  const [dark, setDark] = useState(() => localStorage.getItem('tp-theme') === 'dark');
  const visiblePosts = useMemo(() => {
    const filtered = posts.filter(post => `${post.authorName} ${post.username} ${post.text}`.toLowerCase().includes(query.toLowerCase()));
    if (sort === 'Most liked') return [...filtered].sort((a, b) => b.likes.length - a.likes.length);
    if (sort === 'Most commented') return [...filtered].sort((a, b) => b.comments.length - a.comments.length);
    return filtered;
  }, [posts, query, sort]);

  const openAuth = mode => { setAuthMode(mode); setAuthOpen(true); };
  const toggleTheme = () => setDark(value => {
    const next = !value;
    localStorage.setItem('tp-theme', next ? 'dark' : 'light');
    return next;
  });

  const handleLike = async postId => {
    if (!token) return openAuth('login');
    try { setActionError(''); await like(postId); } catch (failure) { setActionError(failure.message); }
  };
  const handleComment = async (postId, text) => {
    if (!token) { openAuth('login'); throw new Error('Sign in to comment'); }
    await comment(postId, text);
  };
  const handlePublish = async values => {
    if (!token) { openAuth('login'); throw new Error('Sign in to create a post'); }
    await publish(values);
  };

  return <div className={`app ${dark ? 'theme-dark' : ''}`}>
    <header className="topbar"><div className="topbar-inner"><a className="brand" href="/social"><span className="brand-mark"><Compass size={20} strokeWidth={1.7} /></span><span>taskplanet</span></a><div className="top-title">Social</div><div className="top-actions"><Button variant="ghost" size="icon" aria-label={dark ? 'Use light theme' : 'Use dark theme'} onClick={toggleTheme}>{dark ? <Sun size={19} /> : <Moon size={19} />}</Button>{user ? <button className="profile-button" onClick={signOut} title="Sign out"><Avatar name={user.name} online /></button> : <Button variant="outline" size="small" onClick={() => openAuth('login')}><LogIn size={15} /> Sign in</Button>}</div></div></header>
    <div className="page-shell"><aside className="left-rail"><div className="rail-profile"><Avatar name={user?.name || 'TaskPlanet'} size="large" online /><div><strong>{user?.name || 'Your community'}</strong><span>{user ? `@${user.username}` : 'Share a little every day'}</span></div></div><nav className="rail-nav" aria-label="Social navigation"><a href="#feed" className="nav-row nav-active"><Users size={18} /> Social</a><a href="#composer" className="nav-row"><Compass size={18} /> Create a post</a></nav><div className="rail-bottom"><div className="small-rule" /><p>Make today count.</p><span>Good things grow when shared.</span></div></aside>
      <main className="feed-column" id="feed"><div className="mobile-heading"><div><span className="eyebrow">Community</span><h1>Social</h1></div></div><label className="search-field search-row"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search people and posts" aria-label="Search people and posts" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label>
        <PostComposer user={user} onPublish={handlePublish} busy={loading} />
        <div className="feed-toolbar"><div className="feed-tabs">{['Recent', 'Most liked', 'Most commented'].map(option => <button key={option} className={sort === option ? 'feed-tab-active' : ''} onClick={() => setSort(option)}>{option === 'Most commented' ? 'Most discussed' : option}</button>)}</div><span className="post-total">{visiblePosts.length} posts</span></div>
        {error && <Card className="feed-error" role="alert"><span>{error}</span><Button size="small" variant="outline" onClick={refresh}>Retry</Button></Card>}
        <div className="post-list">{loading && !posts.length ? <Card className="empty-card"><p>Loading posts…</p></Card> : visiblePosts.length ? visiblePosts.map(post => <PostCard key={post._id} post={post} user={user} onLike={handleLike} onComment={handleComment} />) : !error && <Card className="empty-card"><h3>{query ? 'No posts found' : 'No posts yet'}</h3><p>{query ? 'Try another search.' : 'Be the first to share something with the community.'}</p></Card>}</div>
        <footer className="feed-footer">TaskPlanet Social</footer>
        {actionError && <Card className="feed-error" role="alert"><span>{actionError}</span><button type="button" onClick={() => setActionError('')} aria-label="Dismiss">×</button></Card>}
      </main></div>
    <nav className="mobile-nav" aria-label="Mobile navigation"><a href="#feed" className="mobile-nav-active"><Users size={18} /><span>Social</span></a><a href="#composer" className="mobile-create"><span>+</span><span>Create</span></a><button onClick={() => user ? signOut() : openAuth('login')}>{user ? <Avatar name={user.name} size="small" /> : <LogIn size={18} />}<span>{user ? 'Sign out' : 'Sign in'}</span></button></nav>
    <AuthDialog key={authMode} open={authOpen} onOpenChange={setAuthOpen} initialMode={authMode} />
  </div>;
}

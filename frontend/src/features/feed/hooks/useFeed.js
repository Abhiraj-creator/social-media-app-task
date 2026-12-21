import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/hooks/useAuth.js';
import { createComment, createPost, getPosts, toggleLike } from '../services/feedService.js';

export function useFeed() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { setPosts(await getPosts()); }
    catch (failure) { setError(failure.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const publish = async values => {
    const post = await createPost(token, values);
    setPosts(current => [post, ...current]);
  };
  const like = async postId => {
    const updated = await toggleLike(token, postId);
    setPosts(current => current.map(post => post._id === updated._id ? updated : post));
  };
  const comment = async (postId, text) => {
    const updated = await createComment(token, postId, text);
    setPosts(current => current.map(post => post._id === updated._id ? updated : post));
  };

  return { posts, loading, error, refresh, publish, like, comment };
}

import { useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { Button, Card } from '../../../shared/components/ui.jsx';
import Avatar from './Avatar.jsx';

export default function PostComposer({ user, onPublish, busy }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const selectImage = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('Choose an image smaller than 5 MB'); event.target.value = ''; return; }
    setError('');
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const submit = async event => {
    event.preventDefault();
    if (!text.trim() && !image) return;
    setError('');
    try { await onPublish({ text, image }); setText(''); setImage(''); if (fileRef.current) fileRef.current.value = ''; }
    catch (failure) { setError(failure.message); }
  };

  return <Card className="composer-card" id="composer"><form onSubmit={submit}>
    <div className="composer-title-row"><div><span className="eyebrow">Say something</span><h2>Create a post</h2></div></div>
    <div className="composer-body"><Avatar name={user?.name || 'Guest'} /><textarea value={text} onChange={event => setText(event.target.value)} placeholder="What's on your mind?" aria-label="Post text" maxLength={2000} /></div>
    {image && <div className="image-preview"><img src={image} alt="Selected post attachment" /><button type="button" onClick={() => { setImage(''); if (fileRef.current) fileRef.current.value = ''; }} aria-label="Remove image"><X size={16} /></button></div>}
    {error && <p className="form-error composer-error" role="alert">{error}</p>}
    <div className="composer-actions"><div className="composer-tools"><button type="button" onClick={() => fileRef.current?.click()}><ImagePlus size={19} /><span>Photo</span></button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={selectImage} /></div><Button type="submit" disabled={busy || (!text.trim() && !image)}>{busy ? 'Posting…' : 'Post'}<Send size={15} /></Button></div>
  </form></Card>;
}

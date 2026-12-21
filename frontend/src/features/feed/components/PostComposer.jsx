import { useRef, useState } from 'react';
import { ImagePlus, Send, X } from 'lucide-react';
import { Button } from '../../../shared/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../shared/components/ui/card';
import { Textarea } from '../../../shared/components/ui/textarea';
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

  return <Card id="composer" className="gap-0 overflow-hidden rounded-2xl border-border bg-card py-0 shadow-sm">
    <CardHeader className="flex flex-row items-center gap-3 border-b border-border bg-accent/40 px-5 py-4">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><ImagePlus className="size-5" /></div>
      <div className="min-w-0"><CardTitle className="font-sans text-lg font-medium leading-tight tracking-normal">Create a post</CardTitle><p className="mt-1 text-sm text-muted-foreground">Share a moment with the community</p></div>
    </CardHeader>
    <form onSubmit={submit}>
      <CardContent className="px-5 pb-4 pt-5">
        <div className="flex items-start gap-3"><Avatar name={user?.name || 'Guest'} size="large" /><Textarea value={text} onChange={event => setText(event.target.value)} placeholder="What's on your mind?" aria-label="Post text" maxLength={2000} className="min-h-24 resize-y border-0 bg-muted/50 px-4 py-3 text-[15px] shadow-none focus-visible:ring-1" /></div>
        {image && <div className="relative ml-15 mt-4 w-fit max-w-[calc(100%-3.75rem)]"><img className="max-h-64 max-w-full rounded-xl border border-border object-cover" src={image} alt="Selected post attachment" /><Button type="button" variant="secondary" size="icon-sm" className="absolute right-2 top-2 rounded-full" onClick={() => { setImage(''); if (fileRef.current) fileRef.current.value = ''; }} aria-label="Remove image"><X /></Button></div>}
        {error && <p className="ml-15 mt-3 text-sm text-destructive" role="alert">{error}</p>}
      </CardContent>
      <div className="flex items-center justify-between border-t border-border px-5 py-3">
        <div><Button type="button" variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground" onClick={() => fileRef.current?.click()}><ImagePlus className="text-primary" /> Add photo</Button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={selectImage} /></div>
        <Button type="submit" size="lg" className="min-w-28 rounded-lg" disabled={busy || (!text.trim() && !image)}>{busy ? 'Posting…' : 'Post'}<Send /></Button>
      </div>
    </form>
  </Card>;
}

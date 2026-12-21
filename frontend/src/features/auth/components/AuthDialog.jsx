import { useEffect, useState } from 'react';
import { Button } from '../../../shared/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../../shared/components/ui/dialog';
import { Input } from '../../../shared/components/ui/input';
import { Label } from '../../../shared/components/ui/label';
import { useAuth } from '../hooks/useAuth.js';

export default function AuthDialog({ open, onOpenChange, initialMode = 'login' }) {
  const { logIn, signUp } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) { setMode(initialMode); setError(''); }
  }, [open, initialMode]);

  const submit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setError(''); setBusy(true);
    try {
      if (mode === 'signup') await signUp(values);
      else await logIn(values);
      onOpenChange(false);
      form.reset();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="gap-6 rounded-2xl border-border bg-card p-0 sm:max-w-md">
      <DialogHeader className="gap-2 border-b border-border px-6 pb-5 pt-6 text-left">
        <div className="mb-2 grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">TP</div>
        <DialogTitle className="font-sans text-2xl font-medium tracking-normal">{mode === 'login' ? 'Welcome back' : 'Join TaskPlanet'}</DialogTitle>
        <DialogDescription>{mode === 'login' ? 'Sign in to share a post and join the conversation.' : 'Create an account to share moments with the community.'}</DialogDescription>
      </DialogHeader>
      <form className="grid gap-4 px-6 pb-2" onSubmit={submit}>
        {mode === 'signup' && <div className="grid gap-2"><Label htmlFor="auth-name">Your name</Label><Input id="auth-name" name="name" placeholder="Name" autoComplete="name" maxLength={60} required /></div>}
        <div className="grid gap-2"><Label htmlFor="auth-email">Email</Label><Input id="auth-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></div>
        <div className="grid gap-2"><Label htmlFor="auth-password">Password</Label><Input id="auth-password" name="password" type="password" placeholder="At least 8 characters" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></div>
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <Button className="mt-1 h-10 w-full" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</Button>
      </form>
      <div className="border-t border-border px-6 py-4 text-center text-sm text-muted-foreground">{mode === 'login' ? 'New to TaskPlanet?' : 'Already have an account?'} <Button type="button" variant="link" className="h-auto px-1 py-0 font-medium" onClick={() => { setError(''); setMode(mode === 'login' ? 'signup' : 'login'); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</Button></div>
    </DialogContent>
  </Dialog>;
}

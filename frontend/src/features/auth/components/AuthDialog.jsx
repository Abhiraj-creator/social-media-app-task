import { useEffect, useState } from 'react';
import { Compass, X } from 'lucide-react';
import { Button, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from '../../../shared/components/ui.jsx';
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

  return <DialogRoot open={open} onOpenChange={onOpenChange}>
    <DialogPortal><DialogOverlay /><DialogContent>
      <div className="auth-top"><span className="auth-mark"><Compass size={19} /></span><DialogClose className="dialog-close" aria-label="Close"><X size={18} /></DialogClose></div>
      <DialogTitle>{mode === 'login' ? 'Welcome back' : 'Join the community'}</DialogTitle>
      <DialogDescription>{mode === 'login' ? 'Sign in to share a post and join the conversation.' : 'Create an account to share moments with the community.'}</DialogDescription>
      <form className="auth-form" onSubmit={submit}>
        {mode === 'signup' && <label>Your name<input name="name" placeholder="Name" autoComplete="name" maxLength={60} required /></label>}
        <label>Email<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</Button>
      </form>
      <div className="auth-switch">{mode === 'login' ? 'New to TaskPlanet?' : 'Already have an account?'} <button type="button" onClick={() => { setError(''); setMode(mode === 'login' ? 'signup' : 'login'); }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></div>
    </DialogContent></DialogPortal>
  </DialogRoot>;
}

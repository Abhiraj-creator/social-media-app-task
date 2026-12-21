import { Avatar as AvatarRoot, AvatarFallback } from '../../../shared/components/ui/avatar';

export default function Avatar({ name = 'Guest', size = 'default' }) {
  const initials = name.split(/[ .]/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'G';
  const colors = ['#c8ded7', '#d9d1c4', '#d4ddeb', '#ead3c9'];
  const background = colors[(name.charCodeAt(0) || 0) % colors.length];
  const sizes = { small: 'size-7 text-[10px]', default: 'size-10 text-xs', large: 'size-12 text-sm' };
  return <AvatarRoot className={sizes[size]} aria-label={name}><AvatarFallback style={{ backgroundColor: background }} className="font-medium text-slate-700">{initials}</AvatarFallback></AvatarRoot>;
}

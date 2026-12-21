export default function Avatar({ name = 'Guest', size = 'normal', online = false }) {
  const initials = name.split(/[ .]/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'G';
  const colors = ['#c8ded7', '#d9d1c4', '#d4ddeb', '#ead3c9'];
  const background = colors[(name.charCodeAt(0) || 0) % colors.length];
  return <span className={`avatar avatar-${size}`} style={{ '--avatar-bg': background }} aria-label={name}>{initials}{online && <i />}</span>;
}

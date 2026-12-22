import { Link } from 'react-router-dom';

export default function Logo({ className = '', tone = 'dark', size = 'md' }) {
  const main = tone === 'light' ? 'text-white' : 'text-ink';
  const sub = tone === 'light' ? 'text-white/60' : 'text-muted';
  const sizes = {
    sm: { main: 'text-[14px] tracking-[0.3em]', sub: 'text-[7px] tracking-[0.46em]' },
    md: { main: 'text-[17px] tracking-[0.34em]', sub: 'text-[8px] tracking-[0.5em]' },
    lg: { main: 'text-[22px] tracking-[0.34em]', sub: 'text-[9px] tracking-[0.52em]' },
  };
  const scale = sizes[size] || sizes.md;

  return (
    <Link to="/" aria-label="STRIDE SNEAKERS" className={`flex flex-col items-center leading-none ${className}`}>
      <span className={`font-black uppercase ${scale.main} ${main}`}>STRIDE</span>
      <span className={`mt-1 font-semibold uppercase ${scale.sub} ${sub}`}>SNEAKERS</span>
    </Link>
  );
}

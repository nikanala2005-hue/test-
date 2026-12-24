export function SearchIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function CartIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.55L21 8H6" />
      <circle cx="10" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
    </svg>
  );
}

export function UserIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...props}>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4S18.1 16.4 19.5 20" />
    </svg>
  );
}

export function StarIcon({ filled = true, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" {...props}>
      <path d="M12 3.5l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10l6.1-.9z" />
    </svg>
  );
}

export function ChevronDownIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ChevronIcon({ direction = 'left', ...props }) {
  const rotate = direction === 'left' ? 0 : 180;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${rotate}deg)` }} {...props}>
      <path d="m14 6-6 6 6 6" />
    </svg>
  );
}

export function BoltIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13.5 2 4 13.2h5.6L9.2 22 20 10.2h-6.1z" />
    </svg>
  );
}

export function TruckIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2.5 7.5h10v9h-10z" />
      <path d="M12.5 11h4l3 3v2.5h-7z" />
      <circle cx="6.5" cy="18.5" r="1.6" />
      <circle cx="16.5" cy="18.5" r="1.6" />
    </svg>
  );
}

export function ShieldIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3 5 6v6c0 4.2 2.9 7.4 7 9 4.1-1.6 7-4.8 7-9V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </svg>
  );
}

export function HeadsetIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
      <path d="M4 13h2.5v5H6a2 2 0 0 1-2-2zM20 13h-2.5v5H18a2 2 0 0 0 2-2z" />
      <path d="M17.5 18v.5a2.5 2.5 0 0 1-2.5 2.5h-2" />
    </svg>
  );
}

export function MenuIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function TrashIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 7h16M9 7V5h6v2M6.5 7l.8 12h9.4l.8-12" />
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TelegramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M21.3 4.3 2.9 11.4c-1 .4-1 1.8 0 2.1l4.3 1.4 1.6 5c.3.9 1.4 1.1 2 .4l2.4-2.4 4.4 3.2c.8.6 1.9.2 2.1-.8l3-14.6c.2-1-.8-1.8-1.4-1.4zM9.6 14.1l8.1-5.4-6.4 6.4-.4 3z" />
    </svg>
  );
}

export function WhatsappIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm5.1 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-1.2-.4-2.6-1.2-3.9-2.5-1.3-1.3-2.1-2.7-2.5-3.9-.2-.7-.2-1.2-.1-1.7.1-.5.7-1.5 1.2-1.7.3-.1.7-.1.9.1l1 1.6c.1.3 0 .6-.2.8l-.5.5c-.2.2-.2.4-.1.6.3.7 1.6 2.2 2.6 2.6.2.1.4.1.6-.1l.5-.5c.2-.2.5-.3.8-.2l1.6 1c.2.2.2.6.1.9z" />
    </svg>
  );
}

export function NikeLogo(props) {
  return (
    <svg viewBox="0 0 100 36" fill="currentColor" {...props}>
      <path d="M6 26.6C3.9 26.5 2 25.6 1.1 23.8c-1.4-2.9.1-6.6 3-9.6 1.6-1.7 3.6-3.2 5.6-4.3-.6 1.1-1.1 2.2-1.4 3.3-.6 2.2-.2 4 1.1 5 1 .8 2.5 1 4.1.7 1.1-.2 2.1-.6 3.2-1L95 4.5 27 32.4c-2.6 1.1-5.1 1.8-7.6 2-2 .2-3.9 0-5.6-.5z" />
    </svg>
  );
}

export function AdidasLogo(props) {
  return (
    <svg viewBox="0 0 60 40" fill="currentColor" {...props}>
      <path d="M33.5 8.5 27 19.8l6.6 3.8L46 6.4zM20.4 15.7 13.9 27l6.6 3.8 6.6-11.3zM7.2 23 3 30.3l6.6 3.8L13.8 27z" />
    </svg>
  );
}

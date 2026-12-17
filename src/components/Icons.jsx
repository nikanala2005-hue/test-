const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function LogoMark({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M24 6 41 42h-6.4L24 17.6 13.4 42H7L24 6Z" fill="currentColor" opacity="0.9" />
      <path d="M16.6 35.6h14.8" stroke="currentColor" strokeWidth="1.1" />
      <path d="M24 6v6.4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  )
}

export const ArrowRight = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)

export const ArrowUpRight = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

export const MenuIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M4 9h16M4 15h16" />
  </svg>
)

export const CloseIcon = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const MailIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="1" />
    <path d="m4 7 8 6 8-6" />
  </svg>
)

export const PhoneIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z" />
  </svg>
)

export const PinIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

export const MedalIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <circle cx="12" cy="9" r="5.5" />
    <path d="m8.5 13.5-2 7 5.5-2.6 5.5 2.6-2-7" />
    <path d="M12 6.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3Z" strokeWidth="0.9" />
  </svg>
)

export const BuildingIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M4 21V8l7-4v17M11 21V11l8 3v7M4 21h17" />
    <path d="M7 9.5v1M7 13v1M7 16.5v1M15 15v1M15 18v1" />
  </svg>
)

export const UsersIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
    <path d="M16 5.2a3.2 3.2 0 0 1 0 5.9M18 14.8c2 .6 3.4 2.3 3.4 4.4" />
  </svg>
)

export const TrophyIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 5H5v1.5A3.5 3.5 0 0 0 8 10M16 5h3v1.5A3.5 3.5 0 0 1 16 10" />
    <path d="M12 13v4M9 21h6M10 17h4" />
  </svg>
)

export const DraftingIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M12 3v10M8.5 21 12 13l3.5 8" />
    <circle cx="12" cy="15" r="1.6" />
    <path d="M5 8.5 12 3l7 5.5" />
  </svg>
)

export const HomeIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4v-9.5Z" />
  </svg>
)

export const TowersIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M4 20V9l5-2.5V20M9 20V13l6-2v9M15 20V8l5 2v10M3 20h18" />
    <path d="M6.5 11v1M6.5 14.5v1M17.5 13v1M17.5 16.5v1" />
  </svg>
)

export const ArmchairIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="M6 12V8.5A2.5 2.5 0 0 1 8.5 6h7A2.5 2.5 0 0 1 18 8.5V12" />
    <path d="M4.5 12.5A2 2 0 0 1 6.5 15v3.5h11V15a2 2 0 1 1 2.5-2.5V19h-1.5M5.5 19H4V12.5a2 2 0 0 1 .5-1.3Z" />
  </svg>
)

export const ClipboardIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <rect x="5" y="4.5" width="14" height="16" rx="1.5" />
    <path d="M9 4.5V3h6v1.5M8.5 9.5h7M8.5 13h7M8.5 16.5h4" />
  </svg>
)

export const SearchIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
)

export const CheckIcon = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
)

export const LinkedInIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.3 8.65 21 10.9 21 14.1V21h-4v-6.1c0-1.45-.03-3.3-2-3.3-2 0-2.3 1.56-2.3 3.2V21H9V9Z" />
  </svg>
)

export const InstagramIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17" cy="7" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

export const PinterestIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" />
    <path d="M10 20c-.4-1.2.2-2.6.5-3.7l1-4.1M9.7 10.6c0-1.7 1.2-3 2.9-3 1.5 0 2.5 1 2.5 2.5 0 1.9-1 3.4-2.5 3.4-.8 0-1.4-.6-1.2-1.4" />
  </svg>
)

export const XIcon = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M17.6 3h3.2l-7 8 8.2 10h-6.4l-5-6.1L4.8 21H1.6l7.5-8.6L1.2 3h6.6l4.5 5.6L17.6 3Zm-1.1 16h1.8L7.7 4.9H5.8L16.5 19Z" />
  </svg>
)

export const socialIcons = {
  LinkedIn: LinkedInIcon,
  Instagram: InstagramIcon,
  Pinterest: PinterestIcon,
  X: XIcon,
}

export const statIcons = {
  years: MedalIcon,
  projects: BuildingIcon,
  satisfaction: UsersIcon,
  awards: TrophyIcon,
}

export const serviceIcons = {
  architecture: DraftingIcon,
  'residential-construction': HomeIcon,
  'commercial-builds': TowersIcon,
  'interior-design': ArmchairIcon,
  'project-management': ClipboardIcon,
}

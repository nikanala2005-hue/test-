export default function BrandLogo({ size = 44, variant = 'red' }) {
  const main = variant === 'light' ? '#ffffff' : '#D71920';
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M24 5.5 40.5 41h-8.6L24 21.4 16.1 41H7.5L24 5.5Z" fill={main} />
      <path d="M18.6 31.2h10.8l3.4 7.6H15.2l3.4-7.6Z" fill={main} opacity="0.55" />
      <path d="M33.5 8.5h11l-4.6 6h-9.6l3.2-6Z" fill={main} opacity="0.4" />
    </svg>
  );
}

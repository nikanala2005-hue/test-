const variants = {
  primary: 'bg-ink text-white hover:bg-ink2',
  outline: 'border border-line bg-white text-ink hover:border-ink',
  lime: 'bg-lime text-ink hover:bg-lime-dark',
  ghost: 'text-ink hover:bg-cloud',
  dark: 'bg-ink text-white hover:bg-ink2',
};

const sizes = {
  sm: 'px-3.5 py-2 text-[12px]',
  md: 'px-5 py-2.5 text-[13px]',
  lg: 'px-6 py-3 text-[13px]',
};

export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  return (
    <Tag
      className={`btn rounded-[6px] ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

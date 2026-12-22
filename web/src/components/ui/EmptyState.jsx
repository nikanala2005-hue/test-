export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-offwhite px-6 py-14 text-center">
      {Icon ? (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-muted shadow-card">
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </div>
      ) : null}
      <h3 className="text-[15px] font-bold text-ink">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-[12.5px] leading-6 text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export default EmptyState;

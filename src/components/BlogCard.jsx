import Link from 'next/link';

export default function BlogCard({ post }) {
  return (
    <article className="group card flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-soft">
        <img
          src={post.image}
          alt={post.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-brand">
          {post.category}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/blog/${post.slug}`} className="clamp-2 text-sm font-bold leading-6 text-ink transition hover:text-brand">
          {post.title}
        </Link>
        <p className="clamp-2 mt-2 text-xs leading-6 text-muted">{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-[11px] text-slate-400">{post.date_label}</span>
          <Link href={`/blog/${post.slug}`} className="text-[11px] font-bold text-brand hover:underline">
            ادامه مطلب ←
          </Link>
        </div>
      </div>
    </article>
  );
}

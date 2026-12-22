import { Link } from 'react-router-dom';
import { Headphones, Package, Tag, Truck } from 'lucide-react';
import { useContent } from '../../context/ContentContext.jsx';

const icons = { truck: Truck, tag: Tag, headset: Headphones, package: Package };

export default function AnnouncementBar() {
  const { content } = useContent();
  const messages = content?.announcement?.messages || [];

  if (!messages.length) {
    return <div className="h-9 bg-ink" />;
  }

  return (
    <div className="bg-ink text-white">
      <div className="container-x relative flex h-9 items-center justify-between gap-4 text-[11px]">
        {messages.map((message, index) => {
          const Icon = icons[message.icon] || Tag;
          const contentNode = (
            <span className="flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5 shrink-0 text-white/70" strokeWidth={1.6} />
              <span className="text-white/85">
                {message.text}
                {message.badge ? (
                  <span className="ms-1 font-bold tracking-wide text-lime">{message.badge}</span>
                ) : null}
              </span>
            </span>
          );

          return (
            <div
              key={`${message.text}-${index}`}
              className={`${index === 0 ? 'flex' : 'hidden'} items-center md:flex ${
                index === 1 ? 'md:absolute md:left-1/2 md:-translate-x-1/2' : ''
              }`}
            >
              {message.href ? (
                <Link to={message.href} className="transition-opacity hover:opacity-80">
                  {contentNode}
                </Link>
              ) : (
                contentNode
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

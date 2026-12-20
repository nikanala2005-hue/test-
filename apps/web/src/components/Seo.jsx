import { useEffect } from 'react';

export default function Seo({ title, description, image, type = 'website', schema }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | اتو درایو` : 'اتو درایو | فروشگاه آنلاین قطعات و لوازم یدکی خودرو';
    document.title = fullTitle;

    const setMeta = (attr, name, content) => {
      if (!content) return;
      let tag = document.head.querySelector(`meta[${attr}="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMeta('property', 'og:title', fullTitle);
    if (description) setMeta('name', 'description', description);
    if (description) setMeta('property', 'og:description', description);
    if (image) setMeta('property', 'og:image', image);
    setMeta('property', 'og:type', type);

    let script;
    if (schema) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [title, description, image, type, schema]);

  return null;
}

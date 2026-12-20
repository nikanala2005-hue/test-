// Maps an in-app route to the .html file that ships in the static demo package.
// Shared by the static router shim (browser) and the export script (node).

export const fileForPath = (pathname = '/') => {
  const clean = String(pathname || '/')
    .split('?')[0]
    .split('#')[0]
    .trim();
  if (!clean || clean === '/') return 'index.html';
  const slug = clean
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .toLowerCase();
  return slug ? `${slug}.html` : 'index.html';
};

export const hrefFor = (to) => {
  const raw =
    typeof to === 'string'
      ? to
      : `${to?.pathname || '/'}${to?.search || ''}${to?.hash || ''}`;
  const hashIndex = raw.indexOf('#');
  const hash = hashIndex >= 0 ? raw.slice(hashIndex) : '';
  const withoutHash = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw;
  const queryIndex = withoutHash.indexOf('?');
  const search = queryIndex >= 0 ? withoutHash.slice(queryIndex) : '';
  const pathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
  return `${fileForPath(pathname)}${search}${hash}`;
};

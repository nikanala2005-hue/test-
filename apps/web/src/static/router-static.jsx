// Router shim used only by the static demo build (aliased over `react-router-dom`
// in vite.static.config.js). It keeps every page and component untouched while:
//   • replacing BrowserRouter with an in-memory router seeded from the .html file
//     that was opened (so `file://` and plain shared hosting both work),
//   • rendering real hrefs that point at the generated .html files.
import { forwardRef } from 'react';
// The real package, imported by file path so it does not hit the alias that
// points `react-router-dom` at this shim.
import * as RRD from 'react-router-dom/dist/index.js';
import { hrefFor } from './routes';

// Re-export the whole API (Routes, Route, Outlet, useParams, useNavigate,
// useLocation, useSearchParams, Navigate, …). The local Link/NavLink/BrowserRouter
// below deliberately shadow the ones re-exported here.
export * from 'react-router-dom/dist/index.js';

const { MemoryRouter, useLocation, useNavigate } = RRD;

const INITIAL_PATH = (typeof window !== 'undefined' && window.__STATIC_ROUTE__) || '/';

export function BrowserRouter({ children }) {
  return <MemoryRouter initialEntries={[INITIAL_PATH]}>{children}</MemoryRouter>;
}

const pathOf = (to) => {
  if (typeof to === 'string') return to.split('?')[0].split('#')[0] || '/';
  return to?.pathname || '/';
};

const isPlainClick = (event, target) => {
  if (event.defaultPrevented) return false;
  if (event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (target && target !== '_self') return false;
  return true;
};

export const Link = forwardRef(function Link(
  { to, replace, state, onClick, target, reloadDocument, ...rest },
  ref
) {
  const navigate = useNavigate();
  const handleClick = (event) => {
    onClick?.(event);
    if (!isPlainClick(event, target)) return;
    event.preventDefault();
    navigate(to, { replace, state });
  };
  return <a ref={ref} href={hrefFor(to)} target={target} onClick={handleClick} {...rest} />;
});

export const NavLink = forwardRef(function NavLink(
  { to, end, replace, state, onClick, target, className, style, children, ...rest },
  ref
) {
  const navigate = useNavigate();
  const location = useLocation();
  const targetPath = pathOf(to);
  const isActive = end
    ? location.pathname === targetPath
    : location.pathname === targetPath || location.pathname.startsWith(`${targetPath}/`);
  const ctx = { isActive, isPending: false, isTransitioning: false };

  const handleClick = (event) => {
    onClick?.(event);
    if (!isPlainClick(event, target)) return;
    event.preventDefault();
    navigate(to, { replace, state });
  };

  return (
    <a
      ref={ref}
      href={hrefFor(to)}
      target={target}
      onClick={handleClick}
      className={typeof className === 'function' ? className(ctx) : className}
      style={typeof style === 'function' ? style(ctx) : style}
      {...rest}
    >
      {typeof children === 'function' ? children(ctx) : children}
    </a>
  );
});

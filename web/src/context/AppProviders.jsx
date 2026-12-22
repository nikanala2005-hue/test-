import { ToastProvider } from './ToastContext.jsx';
import { AuthProvider } from './AuthContext.jsx';
import { ContentProvider } from './ContentContext.jsx';
import { WishlistProvider } from './WishlistContext.jsx';
import { CartProvider } from './CartContext.jsx';

export function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <ContentProvider>
          <WishlistProvider>
            <CartProvider>{children}</CartProvider>
          </WishlistProvider>
        </ContentProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

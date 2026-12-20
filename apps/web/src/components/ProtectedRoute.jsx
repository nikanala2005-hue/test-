import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, admin = false }) {
  const { user, loading, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
  }, [user, loading, navigate, location.pathname, location.search]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <Loader2 className="spin" size={26} style={{ color: '#D71920' }} />
      </div>
    );
  }

  if (!user) return null;

  if (admin && !isAdmin) {
    return (
      <div className="container" style={{ padding: '70px 0' }}>
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>دسترسی غیرمجاز</h2>
          <p className="muted" style={{ fontSize: 13 }}>
            این بخش مخصوص مدیران فروشگاه است. حساب شما دسترسی مدیریت ندارد.
          </p>
        </div>
      </div>
    );
  }

  return children;
}

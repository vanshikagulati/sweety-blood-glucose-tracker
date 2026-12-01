import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SweetyLogo from './SweetyLogo';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <SweetyLogo size={48} />
        <div className="flex items-center gap-2 text-sm font-medium text-sweety-muted">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-lavender-500" />
          Preparing your care workspace...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

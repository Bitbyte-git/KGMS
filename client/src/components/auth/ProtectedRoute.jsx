import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { selectIsAuthenticated, selectIsInitializing, selectPermissions, selectAllowedEditions } from '../../store/slices/authSlice';
import Spinner from '../ui/Spinner';

export const ProtectedRoute = ({ children, requiredModule, requiredAction = 'view' }) => {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitializing = useSelector(selectIsInitializing);
  const permissions = useSelector(selectPermissions);

  if (isInitializing) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-brand-porcelain gap-3">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-brand-muted">Loading KGMS Energy ERP...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If a specific module permission is required, check it
  if (requiredModule && permissions) {
    const modulePerms = permissions[requiredModule];
    // If user has wildcard permissions (like Super Admin) or explicit action
    const hasPermission =
      permissions['*']?.includes('*') ||
      modulePerms?.includes('*') ||
      modulePerms?.includes(requiredAction);

    if (!hasPermission) {
      return (
        <div className="page-container py-16 text-center">
          <div className="max-w-md mx-auto card p-8">
            <h2 className="text-lg font-semibold text-brand-raspberry mb-2">Access Denied</h2>
            <p className="text-sm text-brand-muted mb-4">
              Your account does not have permission to access the <strong>{requiredModule}</strong> module.
            </p>
            <p className="text-xs text-brand-subtle">
              Contact your system administrator if you believe this is an error.
            </p>
          </div>
        </div>
      );
    }
  }

  return children;
};

export default ProtectedRoute;


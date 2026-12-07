import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

// roles: optional array such as ["ACTOR"]. Guests go to /login and come back after.
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container py-5 text-center" role="status">
        <div className="spinner-border text-primary" />
        <span className="visually-hidden">Loading</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location, needLogin: true }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container py-5 text-center">
        <h1 className="h3">You can't open this page</h1>
        <p className="text-secondary">Your account does not have access to it.</p>
      </div>
    );
  }

  return children;
}

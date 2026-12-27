import { Navigate } from "react-router-dom";
import { isAuthenticated, getSessionUser } from "./session.js";

export const ProtectedRoute = ({ children, requiredRole = null }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole) {
    const user = getSessionUser();
    if (user?.role !== requiredRole) {
      return <Navigate to="/profile" replace />;
    }
  }

  return children;
};

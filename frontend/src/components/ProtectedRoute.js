import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If not authorized for this specific route, send them to their role-specific home
    if (user.role === "Admin") return <Navigate to="/dashboard" replace />;
    if (user.role === "Staff") return <Navigate to="/staff-dashboard" replace />;
    if (user.role === "User") return <Navigate to="/user-products" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
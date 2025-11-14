import React from "react";
import { Navigate, useLocation } from "react-router-dom";

/**
 * ProtectedRoute
 * @param {boolean} isLoggedIn - Whether the user is logged in
 * @param {string} role - Current user's role ("vendor" or "user")
 * @param {string} requiredRole - Role required to access this route
 * @param {ReactNode} children - The component to render if authorized
 */
const ProtectedRoute = ({ isLoggedIn, role, requiredRole, children }) => {
  const location = useLocation();

  // 1️⃣ If user is not logged in → redirect to /login
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // 2️⃣ If logged in but has the wrong role → redirect to home
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  // 3️⃣ Otherwise, show the protected content
  return children;
};

export default ProtectedRoute;

import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";

const ProtectedRoute = ({ children, role }) => {
  const { user, vendor } = useStore();
  const location = useLocation();

  // 1️⃣ If route requires vendor and vendor is not logged in
  if (role === "vendor" && !vendor) {
    return (
      <Navigate
        to="/vendor-login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // 2️⃣ If route requires customer and user is not logged in
  if (role === "user" && !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // 3️⃣ If route is open to both but nobody logged in
  if (!user && !vendor) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // 4️⃣ All good → render page
  return children;
};

export default ProtectedRoute;

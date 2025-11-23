import React from "react";
import { Routes, Route } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

// Pages
import Home from "../pages/Home";
import Products from "../pages/Products";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Login from "../pages/Login";
import Register from "../pages/Register";
import UserProfile from "../pages/UserProfile";
import EditProfile from "../pages/EditProfile";
import Wishlist from "../pages/Wishlist";
import MyOrders from "../pages/MyOrders";
import VendorDashboard from "../pages/VendorDashboard";
import Checkout from "../pages/Checkout";
import NotFound from "../pages/NotFound"; // optional but recommended

const AppRouter = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<UserProfile />} />
      <Route path="/edit-profile" element={<EditProfile />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/my-orders" element={<MyOrders />} />



      {/* Protected Routes */}
      <Route
        path="/vendor-dashboard"
        element={
          <ProtectedRoute
            isLoggedIn={!!user}
            role={user?.role}
            requiredRole="vendor"
          >
            <VendorDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/checkout"
        element={
          <ProtectedRoute
            isLoggedIn={!!user}
            role={user?.role}
            requiredRole="user"
          >
            <Checkout />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRouter;
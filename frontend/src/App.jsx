  import React from "react";
  import Navbar from "./components/Navbar";
  import Footer from "./components/Footer";
  import { Routes, Route } from "react-router-dom";

  import Home from "./pages/Home";
  import Products from "./pages/Products";
  import Cart from "./pages/Cart";
  import Login from "./pages/Login";
  import Register from "./pages/Register";
  import UserProfile from "./pages/UserProfile";
  import EditProfile from "./pages/EditProfile";
  import VendorDashboard from "./pages/VendorDashboard";
  import VendorProfile from "./pages/VendorProfile";
  import Checkout from "./pages/Checkout";
  import ProductDetails from "./pages/ProductDetails";
  import Wishlist from "./pages/Wishlist";
  import MyOrders from "./pages/MyOrders";
  import NotFound from "./pages/NotFound";

  function App() {
    return (
      <>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/vendor-profile" element={<VendorProfile />} />
          <Route path="/vendor-dashboard" element={<VendorDashboard />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

        <Footer />
      </>
    );
  }

  export default App;

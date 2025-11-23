import React, { useState, useEffect, useRef, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle, FaShoppingCart } from "react-icons/fa";
import { StoreContext } from "../context/StoreContext";
import "../components/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const [open, setOpen] = useState(false);

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user"));
  const { cartItems, wishlist } = useContext(StoreContext);

  const toggleDropdown = () => setOpen(!open);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setOpen(false);
    navigate("/login");
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (open && dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <nav className="navbar">
      {/* LEFT SIDE LOGO */}
      <div className="navbar-left" onClick={() => navigate("/")}>
        <h2 className="app-title">Artisan’s Corner</h2>
      </div>

      {/* RIGHT SIDE LINKS */}
      <div className="navbar-right">
        {/* Vendor Navbar */}
        {user && user.role === "vendor" ? (
          <>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/products" className="nav-link">Products</Link>
            <Link to="/vendor-dashboard" className="nav-link">Dashboard</Link>
          </>
        ) : (
          <>
            {/* Regular User Navbar */}
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/products" className="nav-link">Products</Link>

            {user && user.role === "user" && (
              <>
                <Link to="/checkout" className="nav-link">Checkout</Link>
                <Link to="/cart" className="nav-link">
                  <FaShoppingCart /> ({cartItems.length})
                </Link>
              </>
            )}

            {/* User Profile Dropdown */}
            {user ? (
              <div className={`user-menu ${open ? "open" : ""}`} ref={dropdownRef}>
                <FaUserCircle className="user-icon" onClick={toggleDropdown} />
                {open && (
                  <div className="dropdown-menu">
                    <p className="welcome-text">Welcome, {user.name}</p>

                    <Link to="/profile" onClick={() => setOpen(false)}>My Profile</Link>
                    <Link to="/wishlist" onClick={() => setOpen(false)}>
                      My Wishlist ({wishlist.length})
                    </Link>
                    <Link to="/my-orders" onClick={() => setOpen(false)}>My Orders</Link>

                    <button className="logout-btn" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="login-btn">Login</Link>
                <Link to="/register" className="register-btn">Register</Link>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

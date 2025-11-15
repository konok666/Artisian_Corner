import React, { useState, useEffect, useRef, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle, FaShoppingCart } from "react-icons/fa";
import { StoreContext } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import "../components/Navbar.css";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const { cartItems, wishlist } = useContext(StoreContext); // ⭐ Added wishlist
  const { user, logout } = useAuth();

  const toggleDropdown = () => setOpen(!open);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  // Close dropdown when clicked outside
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
      <div className="navbar-left">
        <h2 className="app-title">Artisan’s Corner</h2>
      </div>

      <div className="navbar-right">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/products" className="nav-link">Products</Link>

        {user && user.role === "user" && (
          <>
            <Link to="/checkout" className="nav-link">Checkout</Link>

            {/* Cart Count */}
            <Link to="/cart" className="nav-link">
              <FaShoppingCart /> ({cartItems.length})
            </Link>
          </>
        )}

        {user && user.role === "vendor" && (
          <Link to="/vendor-dashboard" className="nav-link">Dashboard</Link>
        )}

        {/* USER LOGGED IN MENU */}
        {user ? (
          <div className={`user-menu ${open ? "open" : ""}`} ref={dropdownRef}>
            <FaUserCircle className="user-icon" onClick={toggleDropdown} />

            {open && (
              <div className="dropdown-menu">
                <p className="welcome-text">Welcome, {user.name}</p>

                {user.role === "user" && (
                  <>
                    <Link to="/profile" onClick={() => setOpen(false)}>
                      Profile
                    </Link>

                    {/* ⭐ Wishlist With Count Like Flipkart */}
                    <Link
                      to="/wishlist"
                      className="wishlist-row"
                      onClick={() => setOpen(false)}
                    >
                      <span>My Wishlist</span>
                      <span className="wishlist-count-text">
                        ({wishlist.length})
                      </span>
                    </Link>

                    <Link to="/orders" onClick={() => setOpen(false)}>
                      My Orders
                    </Link>
                  </>
                )}

                {user.role === "vendor" && (
                  <>
                    <Link to="/vendor-profile" onClick={() => setOpen(false)}>
                      Profile
                    </Link>
                    <Link to="/vendor-orders" onClick={() => setOpen(false)}>
                      Orders
                    </Link>
                  </>
                )}

                <button onClick={handleLogout} className="logout-btn">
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
      </div>
    </nav>
  );
};

export default Navbar;

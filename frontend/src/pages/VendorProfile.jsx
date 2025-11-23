import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/VendorProfile.css";

function VendorProfile() {
  const navigate = useNavigate();
  const { vendor } = useAuth();

  if (!vendor) {
    return (
      <div className="profile-empty">
        <h2>No vendor logged in</h2>
        <button onClick={() => navigate("/vendor-login")}>Go to Login</button>
      </div>
    );
  }

  return (
    <div className="profile-wrapper">
      <div className="profile-container">
        <div className="profile-card">

          {/* Back Button */}
          <button className="back-btn" onClick={() => navigate("/")}>
            ← Back
          </button>

          {/* Vendor Avatar */}
          <div className="profile-avatar">
            <img
              src={
                vendor.profileImage ||
                `https://api.dicebear.com/7.x/avataaars/svg?seed=${vendor.name}`
              }
              alt="Vendor"
            />
          </div>

          {/* Name & Email */}
          <h2>{vendor.name}</h2>
          <p className="profile-email">{vendor.email}</p>

          {/* Vendor Role Badge */}
          <span className="role-badge vendor">Vendor</span>

          {/* Vendor Information */}
          <div className="profile-info">
            <p>
              <strong>Shop Name:</strong> {vendor.shopName || "Not provided"}
            </p>
            <p>
              <strong>Mobile:</strong> {vendor.mobile || "Not provided"}
            </p>
            <p>
              <strong>Bio:</strong> {vendor.bio || "Not provided"}
            </p>
          </div>

          {/* Edit Button */}
          <div className="profile-actions">
            <button
              className="edit-btn"
              onClick={() => navigate("/edit-vendor-profile")}
            >
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VendorProfile;

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/UserProfile.css";

function UserProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    role: "",
    profileImage: "",
    phone: "",
    address: "",
    zip: "",
    city: "",
    state: "",
  });

  useEffect(() => {
    if (!user) {
      setProfileData((p) => ({
        ...p,
        name: "",
        email: "",
        role: "",
        profileImage: "",
        phone: "",
        address: "",
        zip: "",
        city: "",
        state: "",
      }));
      return;
    }

    // Primary source: context user (instant)
    const ctxUser = user;

    // Fallback: users[] array (older saved data)
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const storedUser = users.find((u) => u.email === ctxUser.email) || ctxUser;

    setProfileData({
      name: storedUser.name || "",
      email: storedUser.email || "",
      role: storedUser.role || "user",
      profileImage:
        storedUser.profileImage ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${storedUser.name || storedUser.email}`,
      phone: storedUser.phone || "",
      address: storedUser.address || "",
      zip: storedUser.zip || "",
      city: storedUser.city || "",
      state: storedUser.state || "",
    });
  }, [user]);

  if (!user) {
    return (
      <div className="profile-empty">
        <h2>No user logged in</h2>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </div>
    );
  }

  const handleEdit = () => {
    navigate("/edit-profile");
  };

  return (
    <div className="profile-wrapper">
      <div className="profile-container">
        <div className="profile-card">
          <button className="back-btn" onClick={() => navigate("/")}>
            ← Back
          </button>

          <div className="profile-avatar">
            <img src={profileData.profileImage} alt="Profile" />
          </div>

          <h2>{profileData.name}</h2>
          <p className="profile-email">{profileData.email}</p>

          <span className={`role-badge ${profileData.role}`}>
            {profileData.role === "vendor" ? "Vendor" : "User"}
          </span>

          <div className="profile-info">
            <p>
              <strong>Mobile:</strong> {profileData.phone || "Not provided"}
            </p>
            <p>
              <strong>Address:</strong> {profileData.address || "Not provided"}
            </p>
            <p>
              <strong>ZIP / Area Code:</strong> {profileData.zip || "Not provided"}
            </p>
            <p>
              <strong>City:</strong> {profileData.city || "Not provided"}
            </p>
            <p>
              <strong>State:</strong> {profileData.state || "Not provided"}
            </p>
          </div>

          <div className="profile-actions">
            <button className="edit-btn" onClick={handleEdit}>
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserProfile;

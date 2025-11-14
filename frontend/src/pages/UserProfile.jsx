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
    if (user) {
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const storedUser = users.find((u) => u.email === user.email);

      if (storedUser) {
        setProfileData({
          name: storedUser.name,
          email: storedUser.email,
          role: storedUser.role,
          profileImage:
            storedUser.profileImage ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${storedUser.name}`,
          phone: storedUser.phone || "Not provided",
          address: storedUser.address || "Not provided",
          zip: storedUser.zip || "Not provided",
          city: storedUser.city || "Not provided",
          state: storedUser.state || "Not provided",
        });
      }
    }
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
          {/* Back Button inside profile card */}
          <button className="back-btn" onClick={() => navigate("/")}>
            ← Back
          </button>

          {/* Avatar */}
          <div className="profile-avatar">
            <img src={profileData.profileImage} alt="Profile" />
          </div>

          {/* Name & Email */}
          <h2>{profileData.name}</h2>
          <p className="profile-email">{profileData.email}</p>

          {/* Role Badge */}
          <span className={`role-badge ${profileData.role}`}>
            {profileData.role === "vendor" ? "Vendor" : "User"}
          </span>

          {/* Profile Information */}
          <div className="profile-info">
            <p>
              <strong>Mobile:</strong> {profileData.phone}
            </p>
            <p>
              <strong>Address:</strong> {profileData.address}
            </p>
            <p>
              <strong>ZIP / Area Code:</strong> {profileData.zip}
            </p>
            <p>
              <strong>City:</strong> {profileData.city}
            </p>
            <p>
              <strong>State:</strong> {profileData.state}
            </p>
          </div>

          {/* Edit Button */}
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

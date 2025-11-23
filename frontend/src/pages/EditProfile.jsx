import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/EditProfile.css";

function EditProfile() {
  const { user, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    zip: "",
    city: "",
    state: "",
    profileImage: "",
  });

  const [errors, setErrors] = useState({});
  const [zipLoading, setZipLoading] = useState(false);

  // Load stored user on mount / when user changes
  useEffect(() => {
    if (user) {
      // Prefer current context user (instant), fallback to users[] for older data
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const stored = users.find((u) => u.email === user.email) || user;

      setFormData({
        name: stored.name || "",
        email: stored.email || "",
        phone: stored.phone || "",
        address: stored.address || "",
        zip: stored.zip || "",
        city: stored.city || "",
        state: stored.state || "",
        profileImage:
          stored.profileImage ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${stored.name || stored.email}`,
      });
    }
  }, [user]);

  // Input change handler (only digits for phone/zip)
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone" || name === "zip") {
      if (!/^\d*$/.test(value)) return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));

    if (name === "zip" && value.length === 6) {
      fetchCityState(value);
    }
  };

  // ZIP -> city/state fetch
  const fetchCityState = async (zip) => {
    setZipLoading(true);
    try {
      const resp = await fetch(`https://api.postalpincode.in/pincode/${zip}`);
      const data = await resp.json();

      if (data[0].Status === "Success" && data[0].PostOffice && data[0].PostOffice.length) {
        const office = data[0].PostOffice[0];
        setFormData((prev) => ({
          ...prev,
          city: office.District || prev.city,
          state: office.State || prev.state,
        }));
        setErrors((prev) => ({ ...prev, zip: "" }));
      } else {
        setErrors((prev) => ({ ...prev, zip: "Invalid ZIP Code" }));
        setFormData((prev) => ({ ...prev, city: "", state: "" }));
      }
    } catch (err) {
      setErrors((prev) => ({ ...prev, zip: "Error fetching location" }));
    }
    setZipLoading(false);
  };

  // Image -> base64 (FileReader). We DO NOT use URL.createObjectURL.
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Optional: small client-side file size check
    const maxMB = 4;
    if (file.size > maxMB * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, profileImage: `Max ${maxMB}MB allowed` }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        profileImage: reader.result, // base64 string
      }));
      setErrors((prev) => ({ ...prev, profileImage: "" }));
    };
    reader.readAsDataURL(file);
  };

  // Simple client-side validation
  const validateForm = () => {
    let errs = {};

    if (!formData.name.trim()) errs.name = "Name required";
    if (!formData.address.trim()) errs.address = "Address required";

    if (!/^\d{10}$/.test(formData.phone)) errs.phone = "Phone must be 10 digits";

    if (!/^\d{6}$/.test(formData.zip)) errs.zip = "ZIP must be 6 digits";

    if (!formData.city || !formData.state) errs.zip = errs.zip || "ZIP lookup failed";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Save -> calls updateUserProfile (which merges + persists)
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Use updateUserProfile provided by AuthContext
    updateUserProfile({ ...formData });

    // Navigate back to profile (context update will update UI instantly)
    navigate("/profile");
  };

  if (!user) {
    return (
      <div className="edit-profile-empty">
        <h2>No user logged in</h2>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </div>
    );
  }

  return (
    <div className="edit-profile-container">
      <button className="back-btn" onClick={() => navigate("/profile")}>
        ← Back
      </button>

      <div className="edit-profile-card">
        <h2>Edit Profile</h2>

        <div className="profile-preview">
          <img src={formData.profileImage} alt="Preview" />

          <label className="upload-btn">
            Change Photo
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>
          {errors.profileImage && <p className="error-text">{errors.profileImage}</p>}
        </div>

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? "error" : ""}
          />
          {errors.name && <p className="error-text">{errors.name}</p>}

          <label>Email</label>
          <input type="email" value={formData.email} readOnly />

          <label>Phone</label>
          <input
            type="text"
            name="phone"
            maxLength="10"
            value={formData.phone}
            onChange={handleChange}
            className={errors.phone ? "error" : ""}
            placeholder="Enter your 10-digit mobile number"
          />
          {errors.phone && <p className="error-text">{errors.phone}</p>}

          <label>Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className={errors.address ? "error" : ""}
            placeholder="Enter your delivery address"
          />
          {errors.address && <p className="error-text">{errors.address}</p>}

          <label>ZIP / Area Code</label>
          <input
            type="text"
            name="zip"
            value={formData.zip}
            onChange={handleChange}
            maxLength="6"
            className={errors.zip ? "error" : ""}
            placeholder="Enter your 6-digit ZIP code"
          />
          {errors.zip && <p className="error-text">{errors.zip}</p>}

          <label>City</label>
          <input type="text" value={formData.city} readOnly />

          <label>State</label>
          <input type="text" value={formData.state} readOnly />

          <button type="submit" className="save-btn">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;

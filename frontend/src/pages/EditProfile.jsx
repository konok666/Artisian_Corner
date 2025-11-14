import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/EditProfile.css";

function EditProfile() {
  const { user, setUser } = useAuth();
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

  useEffect(() => {
    if (user) {
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const stored = users.find(u => u.email === user.email);
      if (stored) {
        setFormData({
          name: stored.name,
          email: stored.email,
          phone: stored.phone || "",
          address: stored.address || "",
          zip: stored.zip || "",
          city: stored.city || "",
          state: stored.state || "",
          profileImage: stored.profileImage ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${stored.name}`
        });
      }
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone" || name === "zip") {
      if (!/^\d*$/.test(value)) return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
    if (name === "zip" && value.length === 6) {
      fetchCityState(value);
    }
  };

  const fetchCityState = async (zip) => {
    setZipLoading(true);
    try {
      const resp = await fetch(`https://api.postalpincode.in/pincode/${zip}`);
      const data = await resp.json();
      if (data[0].Status === "Success") {
        const postOffice = data[0].PostOffice[0];
        setFormData(prev => ({
          ...prev,
          city: postOffice.District,
          state: postOffice.State
        }));
        setErrors(prev => ({
          ...prev,
          zip: ""
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          zip: "Invalid PIN code."
        }));
        setFormData(prev => ({
          ...prev,
          city: "",
          state: ""
        }));
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, zip: "Error fetching location." }));
    }
    setZipLoading(false);
  };

  const validateForm = () => {
    let errs = {};
    if (!formData.name.trim()) errs.name = "Full name is required.";
    if (!formData.address.trim()) errs.address = "Address is required.";
    if (!/^\d{10}$/.test(formData.phone)) {
      errs.phone = "Enter a valid 10-digit mobile number.";
    }
    if (!/^\d{6}$/.test(formData.zip)) {
      errs.zip = "Enter a valid 6-digit ZIP code.";
    }
    if (!formData.city || !formData.state) {
      errs.zip = errs.zip || "ZIP code not recognized.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profileImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const updated = users.map(u =>
      u.email === user.email ? { ...u, ...formData } : u
    );
    localStorage.setItem("users", JSON.stringify(updated));
    setUser({ ...user, ...formData });

    alert("Profile updated successfully!");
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
      <button className="back-btn" onClick={() => navigate("/profile")}>← Back</button>

      <div className="edit-profile-card">
        <h2>Edit Profile</h2>

        <div className="profile-preview">
          <img src={formData.profileImage} alt="Profile Preview"/>
          <label className="upload-btn">
            Change Photo
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>
        </div>

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={errors.name ? "error" : ""}
          />
          {errors.name && <p className="error-text">{errors.name}</p>}

          <label>Email</label>
          <input type="email" name="email" value={formData.email} readOnly />
          
          <label>Mobile Number</label>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            maxLength="10"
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
          <input
            type="text"
            name="city"
            value={formData.city}
            readOnly
          />

          <label>State</label>
          <input
            type="text"
            name="state"
            value={formData.state}
            readOnly
          />

          <button type="submit" className="save-btn">Save Changes</button>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;

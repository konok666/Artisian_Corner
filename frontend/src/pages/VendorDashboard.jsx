import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import "../styles/VendorDashboard.css";

function VendorDashboard() {
  const { addProduct, updateProduct, removeProduct, products = [] } = useContext(StoreContext);
  const { vendor, logout, updateVendorProfile } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("welcome");
  
  // Vendor profile state
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    shopName: "",
    mobile: "",
    bio: "",
    profileImage: "",
    vendorId: "",
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Product form - USED FOR BOTH ADDING AND EDITING
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
  });
  const [editingProduct, setEditingProduct] = useState(null);

  // FIX: Load vendor state and handle navigation
  useEffect(() => {
    // 1. Handle redirection if vendor is explicitly null/logged out
    if (vendor === null) {
      navigate("/login");
      return;
    }
    
    // 2. Safely initialize/update local profile state only when vendor object changes
    if (vendor) {
        setProfile({
            ...vendor,
            vendorId: vendor.vendorId || Date.now(), // fallback if missing
        });
    }
    // Only dependency is vendor and navigate.
  }, [vendor, navigate]); 
  
  // Add a very strong safety check at the top of the render block
  if (!vendor || !profile.vendorId) {
      // This is the strong guard that should prevent the blank screen.
      return <div className="loading-state">Loading dashboard...</div>;
  }


  // Filter only products of logged-in vendor
  const vendorProducts = products.filter(
    (p) => String(p.vendorId) === String(vendor.vendorId)
  );
  
  // --- PROFILE HANDLERS ---
  const handleProfileChange = (e) =>
    setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleProfileImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () =>
      setProfile((prev) => ({ ...prev, profileImage: reader.result }));

    reader.readAsDataURL(file);
  };
  
  const handleProfileSave = () => {
    if (!profile.vendorId) {
      alert("Vendor ID missing. Cannot save profile.");
      return;
    }

    // Call context function to update state and storage
    updateVendorProfile(profile);

    // Explicitly set editing state to false to close the form
    setIsEditingProfile(false);
  };

  // --- PRODUCT HANDLERS ---
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleProductSubmit = (e) => {
    e.preventDefault();

    const priceValue = parseFloat(form.price);

    if (!form.name || !form.description || isNaN(priceValue) || priceValue <= 0) {
      alert("Please fill out all fields correctly (price must be a valid number).");
      return;
    }

    if (editingProduct) {
      const updated = {
        ...editingProduct,
        name: form.name,
        description: form.description,
        price: priceValue,
        image: form.image,
      };
      updateProduct(editingProduct.id, updated);
      setEditingProduct(null);
      setForm({ name: "", description: "", price: "", image: "" });
      return;
    }

    const newProduct = {
      ...form,
      price: priceValue,
      id: Date.now(),
      sold: 0,
      vendorId: vendor.vendorId,
    };

    addProduct(newProduct);
    setForm({ name: "", description: "", price: "", image: "" });
  };
  
  const handleRemove = (id) => removeProduct(id);
  const handleCardClick = (id) => navigate(`/product/${id}`);

  const handleEditClick = (p) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      image: p.image,
    });
    setActiveTab("products");
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setForm({ name: "", description: "", price: "", image: "" });
  };
  
  // Dashboard stats
  const totalOrders = vendorProducts.reduce((acc, p) => acc + (p.sold || 0), 0);
  const totalEarnings = vendorProducts
    .reduce((acc, p) => acc + (parseFloat(p.price) || 0) * (p.sold || 0), 0)
    .toFixed(2);

  return (
    <div className="vendor-dashboard-container">
      {/* Sidebar */}
      <aside className="vendor-sidebar">
        <div className="vendor-profile-sidebar">
          <p className="sidebar-welcome">Welcome, {profile?.name}</p>
          <p className="sidebar-email">{profile?.email}</p>
        </div>

        <ul>
          <li className={activeTab === "welcome" ? "active" : ""} onClick={() => setActiveTab("welcome")}>
            Dashboard
          </li>
          <li className={activeTab === "profile" ? "active" : ""} onClick={() => setActiveTab("profile")}>
            Profile
          </li>
          <li className={activeTab === "products" ? "active" : ""} onClick={() => { setActiveTab("products"); handleCancelEdit(); }}>
            Add Products
          </li>
          <li className={activeTab === "orders" ? "active" : ""} onClick={() => setActiveTab("orders")}>
            Orders
          </li>
          <li className="logout" onClick={logout}>
            Logout
          </li>
        </ul>
      </aside>

      {/* MAIN CONTENT */}
      <main className="vendor-main">
        {/* WELCOME TAB */}
        {activeTab === "welcome" && (
          <div className="vendor-section welcome-section">
            <h3>Welcome to your Dashboard, {profile?.name}!</h3>
            <p>Manage your products, view orders, and update your profile.</p>

            <div className="stats-cards">
              <div className="stats-card">
                <h4>Total Products</h4>
                <p>{vendorProducts.length}</p>
              </div>

              <div className="stats-card">
                <h4>Total Orders</h4>
                <p>{totalOrders}</p>
              </div>

              <div className="stats-card">
                <h4>Total Earnings</h4>
                <p>${totalEarnings}</p>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="vendor-section products-section">
            <div className="add-product-card">
              <h3>{editingProduct ? "Edit Product" : "Add Product"}</h3>

              <form className="vendor-form" onSubmit={handleProductSubmit}>
                <input type="text" name="name" placeholder="Product Name" value={form.name} onChange={handleChange} required />
                <input type="text" name="description" placeholder="Description" value={form.description} onChange={handleChange} required />
                <input type="number" name="price" placeholder="Price" value={form.price} onChange={handleChange} required />
                <input type="text" name="image" placeholder="Image URL (optional)" value={form.image} onChange={handleChange} />
                <button type="submit">{editingProduct ? "Save Changes" : "Add Product"}</button>
                {editingProduct && <button type="button" className="cancel-edit-btn" onClick={handleCancelEdit}>Cancel</button>}
              </form>
            </div>

            <div className="products-list-card">
              <h3>Your Products</h3>
              {vendorProducts.length === 0 ? (
                <p>No products added yet.</p>
              ) : (
                <div className="product-grid">
                  {vendorProducts.map((p) => (
                    <div className="product-card" key={p.id} onClick={() => handleCardClick(p.id)}>
                      {p.image && <img src={p.image} alt={p.name} />}
                      <h4>{p.name}</h4>
                      <p>{p.description}</p>
                      <p>${p.price}</p>

                      <div className="product-actions">
                        <button className="edit-btn" onClick={(e) => { e.stopPropagation(); handleEditClick(p); }}>Edit</button>
                        <button className="remove-btn" onClick={(e) => { e.stopPropagation(); handleRemove(p.id); }}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="vendor-section">
            <h3>Orders</h3>
            {vendorProducts.filter((p) => (p.sold || 0) > 0).length === 0 ? (
              <p>No orders yet.</p>
            ) : (
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price ($)</th>
                    <th>Sold</th>
                    <th>Total ($)</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorProducts.filter((p) => (p.sold || 0) > 0).map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{parseFloat(p.price).toFixed(2)}</td>
                      <td>{p.sold}</td>
                      <td>{(parseFloat(p.price) * p.sold).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <h4>Total Orders: {totalOrders}</h4>
            <h4>Total Earnings: ${totalEarnings}</h4>
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="vendor-section profile-section">
            {!isEditingProfile ? (
              <div className="profile-card">
                <div className="profile-avatar">
                  <img src={profile.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} alt="Vendor" />
                </div>
                <h2>{profile.name}</h2>
                <p className="profile-email">{profile.email}</p>
                <span className="role-badge vendor">Vendor</span>

                <div className="profile-info">
                  <p><strong>Shop Name:</strong> {profile.shopName || "Not provided"}</p>
                  <p><strong>Mobile:</strong> {profile.mobile || "Not provided"}</p>
                  <p><strong>Bio:</strong> {profile.bio || "Not provided"}</p>
                </div>

                <div className="profile-actions">
                  <button className="edit-btn" onClick={() => setIsEditingProfile(true)}>Edit Profile</button>
                </div>
              </div>
            ) : (
              <div className="profile-card">
                <h3>Edit Profile</h3>
                <div className="vendor-form profile-edit-form">
                  <input type="text" name="name" placeholder="Name" value={profile.name} onChange={handleProfileChange} />
                  <input type="email" name="email" placeholder="Email" value={profile.email} onChange={handleProfileChange} />
                  <input type="text" name="shopName" placeholder="Shop Name" value={profile.shopName} onChange={handleProfileChange} />
                  <input type="text" name="mobile" placeholder="Mobile" value={profile.mobile} maxLength={10}
                    onChange={(e) => { if (/^\d*$/.test(e.target.value)) setProfile({ ...profile, mobile: e.target.value }); }} />
                  <input type="text" name="bio" placeholder="Bio" value={profile.bio} onChange={handleProfileChange} />
                  <input type="file" accept="image/*" onChange={handleProfileImageUpload} />
                  
                  <button onClick={(e) => { e.preventDefault(); handleProfileSave(); }}>Save Profile</button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default VendorDashboard;
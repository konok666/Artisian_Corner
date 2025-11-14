import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import "../styles/VendorDashboard.css";

const demoOrders = [
  { id: 1, product: "Handmade Vase", quantity: 2, price: 50 },
  { id: 2, product: "Wooden Necklace", quantity: 1, price: 30 },
];

function VendorDashboard() {
  const { addProduct, updateProduct, removeProduct, products } = useContext(StoreContext);
  const [form, setForm] = useState({ name: "", description: "", price: "", image: "" });
  const [editingId, setEditingId] = useState(null);
  const [orders] = useState(demoOrders);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddOrUpdateProduct = (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.price) return;

    if (editingId) {
      updateProduct(editingId, { ...form, id: editingId });
      setEditingId(null);
    } else {
      const newProduct = { ...form, id: Date.now() };
      addProduct(newProduct);
    }

    setForm({ name: "", description: "", price: "", image: "" });
  };

  const handleEdit = (product) => {
    setForm({ name: product.name, description: product.description, price: product.price, image: product.image });
    setEditingId(product.id);
  };

  const handleRemove = (id) => {
    removeProduct(id);
  };

  const handleCardClick = (id) => {
    navigate(`/product/${id}`);
  };

  const totalEarnings = orders.reduce((acc, order) => acc + order.price * order.quantity, 0);

  return (
    <div className="vendor-dashboard">
      <h2>Vendor Dashboard</h2>

      {/* Add / Edit Product Form */}
      <div className="vendor-section">
        <h3>{editingId ? "Edit Product" : "Add Product"}</h3>
        <form className="vendor-form" onSubmit={handleAddOrUpdateProduct}>
          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="price"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="image"
            placeholder="Image URL"
            value={form.image}
            onChange={handleChange}
          />
          <button type="submit">{editingId ? "Update Product" : "Add Product"}</button>
        </form>
      </div>

      {/* Product List */}
      <div className="vendor-section">
        <h3>Your Products</h3>
        {products.length === 0 ? (
          <p>No products added yet.</p>
        ) : (
          <div className="product-grid">
            {products.map((p) => (
              <div
                className="product-card"
                key={p.id}
                onClick={() => handleCardClick(p.id)}
                style={{ cursor: "pointer" }}
              >
                {p.image && <img src={p.image} alt={p.name} />}
                <h4>{p.name}</h4>
                <p>{p.description}</p>
                <p>${p.price}</p>
                <div className="product-actions">
                  <button
                    className="edit-btn"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent navigation
                      handleEdit(p);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="remove-btn"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent navigation
                      handleRemove(p.id);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Orders */}
      <div className="vendor-section">
        <h3>Orders</h3>
        {orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price ($)</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.product}</td>
                  <td>{order.quantity}</td>
                  <td>{order.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <h4>Total Earnings: ${totalEarnings}</h4>
      </div>
    </div>
  );
}

export default VendorDashboard;

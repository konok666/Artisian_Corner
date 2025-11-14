import React, { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import "../styles/Checkout.css";

function Checkout() {
  const { cartItems, setCartItems, clearCart } = useContext(StoreContext);
  const navigate = useNavigate();

  const [shippingInfo, setShippingInfo] = useState({
    name: "",
    address: "",
    city: "",
    zip: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});

  // Load cart from localStorage on refresh
  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cartItems")) || [];
    setCartItems(savedCart);
  }, [setCartItems]);

  const totalAmount = cartItems.reduce(
    (acc, item) => acc + item.price * (item.quantity || 1),
    0
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo({ ...shippingInfo, [name]: value });

    // Remove error when user types
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const validate = () => {
    const newErrors = {};
    const zipPattern = /^[0-9]{5,10}$/;
    const phonePattern = /^[0-9]{10,15}$/;

    if (!shippingInfo.name) newErrors.name = "Name is required";
    if (!shippingInfo.address) newErrors.address = "Address is required";
    if (!shippingInfo.city) newErrors.city = "City is required";
    if (!shippingInfo.zip) newErrors.zip = "ZIP is required";
    else if (!zipPattern.test(shippingInfo.zip))
      newErrors.zip = "ZIP must be 5-10 digits";
    if (!shippingInfo.phone) newErrors.phone = "Phone is required";
    else if (!phonePattern.test(shippingInfo.phone))
      newErrors.phone = "Phone must be 10-15 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (!validate()) return;

    alert(
      `Payment of ₹${totalAmount.toFixed(
        2
      )} successful!\nThank you, ${shippingInfo.name}`
    );
    clearCart();
    navigate("/");
  };

  return (
    <div className="checkout-container">
      {/* Back button top-left */}
      <button className="back-top-btn" onClick={() => navigate("/cart")}>
        ← Back
      </button>

      <h2>Checkout</h2>

      {cartItems.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div className="checkout-items">
            {cartItems.map((item, index) => (
              <div className="checkout-item" key={index}>
                <div>
                  {item.name} × {item.quantity || 1}
                </div>
                <div>₹{(item.price * (item.quantity || 1)).toFixed(2)}</div>
              </div>
            ))}
          </div>

          <h3 className="checkout-total">Total: ₹{totalAmount.toFixed(2)}</h3>

          <div className="shipping-form">
            <h4>Shipping Details</h4>

            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={shippingInfo.name}
              onChange={handleInputChange}
              className={errors.name ? "error" : ""}
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}

            <input
              type="text"
              name="address"
              placeholder="Address"
              value={shippingInfo.address}
              onChange={handleInputChange}
              className={errors.address ? "error" : ""}
            />
            {errors.address && (
              <span className="error-msg">{errors.address}</span>
            )}

            <div className="city-zip">
              <input
                type="text"
                name="city"
                placeholder="City"
                value={shippingInfo.city}
                onChange={handleInputChange}
                className={errors.city ? "error" : ""}
              />
              <input
                type="text"
                name="zip"
                placeholder="ZIP / Area Code"
                value={shippingInfo.zip}
                onChange={handleInputChange}
                className={errors.zip ? "error" : ""}
              />
            </div>
            {errors.city && <span className="error-msg">{errors.city}</span>}
            {errors.zip && <span className="error-msg">{errors.zip}</span>}

            <input
              type="text"
              name="phone"
              placeholder="Phone Number"
              value={shippingInfo.phone}
              onChange={handleInputChange}
              className={errors.phone ? "error" : ""}
            />
            {errors.phone && <span className="error-msg">{errors.phone}</span>}
          </div>

          <div className="checkout-buttons">
            <button className="checkout-btn" onClick={handleCheckout}>
              Place Order
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default Checkout;

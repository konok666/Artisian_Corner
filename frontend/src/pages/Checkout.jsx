import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import "../styles/Checkout.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems, setCartItems, clearCart, removeSingleItem, getTotalPrice } =
    useContext(StoreContext);
  const { user } = useAuth();

  const stateProduct = location.state?.product || null;
  const isBuyNow = !!location.state?.buyNow;

  // If Buy Now: use the single product; else use cartItems
  const [items, setItems] = useState(() => {
    if (stateProduct) {
      return [{ ...stateProduct, quantity: stateProduct.quantity || 1 }];
    }
    return cartItems.map((c) => ({ ...c, quantity: c.quantity || 1 }));
  });

  // Prefill shipping info from auth user if available
  const [shippingInfo, setShippingInfo] = useState({
    name: user?.name || "",
    address: user?.address || "",
    city: user?.city || "",
    zip: user?.zip || "",
    phone: user?.phone || "",
  });

  useEffect(() => {
    // sync if cart changes (e.g., user came from cart)
    if (!stateProduct) {
      setItems(cartItems.map((c) => ({ ...c, quantity: c.quantity || 1 })));
    }
  }, [cartItems, stateProduct]);

  const [errors, setErrors] = useState({});

  const handleQtyChange = (idx, val) => {
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, quantity: Math.max(1, val) } : it))
    );
  };

  const validate = () => {
    const newErrors = {};
    const zipPattern = /^[0-9]{3,10}$/;
    const phonePattern = /^[0-9]{7,15}$/;

    if (!shippingInfo.name) newErrors.name = "Name required";
    if (!shippingInfo.address) newErrors.address = "Address required";
    if (!shippingInfo.city) newErrors.city = "City required";
    if (!shippingInfo.zip || !zipPattern.test(shippingInfo.zip))
      newErrors.zip = "ZIP invalid";
    if (!shippingInfo.phone || !phonePattern.test(shippingInfo.phone))
      newErrors.phone = "Phone invalid";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const computeTotal = () =>
    items.reduce((acc, it) => acc + (it.price || 0) * (it.quantity || 1), 0);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo((s) => ({ ...s, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePlaceOrder = () => {
    if (items.length === 0) {
      toast.error("No items to checkout");
      return;
    }
    if (!validate()) return;

    // Create order object
    const order = {
      id: Date.now(),
      items,
      shippingInfo,
      total: computeTotal(),
      date: new Date().toISOString(),
      byUser: user?.email || "guest",
    };

    // save order to localStorage (simple persistence)
    const existing = JSON.parse(localStorage.getItem("orders")) || [];
    existing.push(order);
    localStorage.setItem("orders", JSON.stringify(existing));

    // Behavior for Option B:
    // If this was a Buy Now single-product checkout, remove that product from cart (if present)
    if (isBuyNow && stateProduct) {
      removeSingleItem(stateProduct.id);
    } else {
      // Full cart checkout → clear cart
      clearCart();
    }

    toast.success("Order placed successfully!");
    // Navigate to a success page or home
    setTimeout(() => {
      navigate("/");
    }, 900);
  };

  return (
    <div className="checkout-container">
      <button className="back-top-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h2>Checkout</h2>

      {items.length === 0 ? (
        <p>No items to checkout.</p>
      ) : (
        <>
          <div className="checkout-items">
            {items.map((item, index) => (
              <div className="checkout-item" key={index}>
                <div className="checkout-item-left">
                  <img src={item.image} alt={item.name} />
                  <div>
                    <strong>{item.name}</strong>
                    <div>₹{item.price}</div>
                  </div>
                </div>

                <div className="checkout-item-right">
                  <label>Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleQtyChange(index, Number(e.target.value))}
                  />
                  <div>
                    Subtotal: ₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h3 className="checkout-total">Total: ₹{computeTotal().toFixed(2)}</h3>

          <div className="shipping-form">
            <h4>Shipping Details</h4>

            <input
              type="text"
              name="name"
              placeholder="Full name"
              value={shippingInfo.name}
              onChange={handleInputChange}
              className={errors.name ? "error" : ""}
            />
            {errors.name && <div className="error-msg">{errors.name}</div>}

            <input
              type="text"
              name="address"
              placeholder="Address"
              value={shippingInfo.address}
              onChange={handleInputChange}
              className={errors.address ? "error" : ""}
            />
            {errors.address && <div className="error-msg">{errors.address}</div>}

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
                placeholder="ZIP / Area code"
                value={shippingInfo.zip}
                onChange={handleInputChange}
                className={errors.zip ? "error" : ""}
              />
            </div>
            {errors.city && <div className="error-msg">{errors.city}</div>}
            {errors.zip && <div className="error-msg">{errors.zip}</div>}

            <input
              type="text"
              name="phone"
              placeholder="Phone"
              value={shippingInfo.phone}
              onChange={handleInputChange}
              className={errors.phone ? "error" : ""}
            />
            {errors.phone && <div className="error-msg">{errors.phone}</div>}
          </div>

          <div className="checkout-buttons">
            <button className="checkout-btn" onClick={handlePlaceOrder}>
              Place Order
            </button>
          </div>
        </>
      )}

      <ToastContainer />
    </div>
  );
}

export default Checkout;

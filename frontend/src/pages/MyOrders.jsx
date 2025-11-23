import React, { useEffect, useState, useContext } from "react";
import "../styles/MyOrders.css";
import { StoreContext } from "../context/StoreContext";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const { addToCartDirect } = useContext(StoreContext);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("orders")) || [];
    setOrders(saved.reverse());
  }, []);

  /* -----------------------------
      CANCEL ORDER
  ----------------------------- */
  const handleCancelOrder = (order) => {
    const notAllowedStatuses = ["Shipped", "Out for Delivery", "Delivered"];

    if (notAllowedStatuses.includes(order.status)) {
      alert("This order cannot be cancelled now.");
      return;
    }

    // Restore items to cart
    order.items.forEach((item) => {
      addToCartDirect(item);
    });

    const updatedOrders = orders.map((o) =>
      o.id === order.id
        ? {
            ...o,
            status: "Cancelled",
            deliveryDate: "Cancelled",
            timeline: [
              { label: "Order Confirmed", completed: false },
              { label: "Packed", completed: false },
              { label: "Shipped", completed: false },
              { label: "Out for Delivery", completed: false },
              { label: "Delivered", completed: false },
              { label: "Cancelled", completed: true },
            ],
            refundMsg: "Refund will be processed within 2–5 business days."
          }
        : o
    );

    setOrders(updatedOrders);
    localStorage.setItem("orders", JSON.stringify([...updatedOrders].reverse()));
  };

  /* -----------------------------
      REMOVE CANCELLED ORDER
  ----------------------------- */
  const handleRemoveCancelled = (id) => {
    const updatedOrders = orders.filter((o) => o.id !== id);
    setOrders(updatedOrders);
    localStorage.setItem("orders", JSON.stringify([...updatedOrders].reverse()));
  };

  return (
    <div className="orders-container">
      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-header">
              <p><strong>Order ID:</strong> {order.id}</p>
              <p><strong>Date:</strong> {new Date(order.date).toDateString()}</p>
            </div>

            {order.items?.map((item, i) => (
              <div className="order-item" key={i}>
                <img src={item.image} alt={item.name} />
                <div>
                  <h4>{item.name}</h4>
                  <p>Qty: {item.quantity}</p>
                  <p>₹{item.price}</p>
                </div>
              </div>
            ))}

            <div className="order-status">
              <h3>Status: {order.status}</h3>

              <div className="status-track">
                {order.timeline?.map((step, idx) => (
                  <div
                    key={idx}
                    className={`status-step ${step.completed ? "active" : ""}`}
                  >
                    <span className="step-dot"></span>
                    <p>{step.label}</p>
                  </div>
                ))}
              </div>

              <p className="delivery-date">
                Expected Delivery: {order.deliveryDate}
              </p>

              {order.refundMsg && (
                <p className="refund-text">{order.refundMsg}</p>
              )}

              {/* Cancel Order Button */}
              {order.status !== "Cancelled" &&
                order.status !== "Delivered" &&
                order.status !== "Shipped" &&
                order.status !== "Out for Delivery" && (
                  <button
                    className="cancel-order-btn"
                    onClick={() => handleCancelOrder(order)}
                  >
                    Cancel Order
                  </button>
                )}

              {/* Remove Cancelled Order Button */}
              {order.status === "Cancelled" && (
                <>
                  <p className="cancelled-text">Order Cancelled</p>

                  <button
                    className="remove-order-btn"
                    onClick={() => handleRemoveCancelled(order.id)}
                  >
                    Remove Order
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default MyOrders;

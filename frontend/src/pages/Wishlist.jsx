import React, { useContext } from "react";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";
import "../styles/Wishlist.css";

const Wishlist = () => {
  const { wishlist, removeFromWishlist } = useContext(StoreContext);
  const navigate = useNavigate();

  return (
    <div className="wishlist-page">
      <h2>Your Wishlist</h2>

      {wishlist.length === 0 ? (
        <p>No favorite products yet.</p>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((item) => (
            <div
              className="wishlist-card"
              key={item.id}
              onClick={() => navigate(`/product/${item.id}`)}
            >
              <img src={item.image} alt={item.name} />

              <h3>{item.name}</h3>
              <p>₹{item.price}</p>

              <button
                className="remove-wishlist-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromWishlist(item.id);
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;

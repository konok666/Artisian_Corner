import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { ToastContainer, toast } from "react-toastify";
import { FaStar, FaHeart } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import Review from "../components/Review";
import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, wishlist, addToWishlist, removeFromWishlist } =
    useContext(StoreContext);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [averageRating, setAverageRating] = useState(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [showModal, setShowModal] = useState(false);

  // static products
  const products = [
    {
      id: 1,
      name: "Handcrafted Clay Vase",
      price: 450,
      description: "Beautifully handcrafted clay vase.",
      image:
        "https://images.unsplash.com/photo-1616628188502-1846a4412b9b?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 2,
      name: "Wooden Jewelry Box",
      price: 799,
      description: "Elegant wooden jewelry box.",
      image:
        "https://images.unsplash.com/photo-1602519868073-5f7e4b835b08?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 3,
      name: "Handwoven Basket",
      price: 320,
      description: "Eco-friendly handwoven basket.",
      image:
        "https://images.unsplash.com/photo-1553531888-a96b53a31c73?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 4,
      name: "Embroidered Cushion Cover",
      price: 260,
      description: "Colorful embroidered cushion cover.",
      image:
        "https://images.unsplash.com/photo-1600185365483-26d7a2ea23d8?auto=format&fit=crop&w=400&q=80",
    },
  ];

  const product = products.find((p) => p.id === parseInt(id));
  if (!product) return <p>Product not found!</p>;

  const calculateAverageRating = () => {
    const storedReviews = JSON.parse(localStorage.getItem("reviews")) || {};
    const productReviews = storedReviews[product.id] || [];

    if (productReviews.length > 0) {
      const total = productReviews.reduce((sum, r) => sum + (r.rating || 0), 0);
      const avg = total / productReviews.length;
      setAverageRating(avg.toFixed(1));
      setTotalReviews(productReviews.length);
    } else {
      setAverageRating(null);
      setTotalReviews(0);
    }
  };

  useEffect(() => {
    calculateAverageRating();
  }, [id]);

  useEffect(() => {
    const handleReviewChange = () => calculateAverageRating();
    window.addEventListener("reviewsUpdated", handleReviewChange);
    return () => window.removeEventListener("reviewsUpdated", handleReviewChange);
  }, []);

  const handleAddToCart = () => {
    if (!user) {
      toast.warning("Please login first to add items to your cart!", {
        position: "top-center",
        autoClose: 2500,
        theme: "colored",
      });
      setTimeout(() => navigate("/login"), 2500);
      return;
    }

    addToCart(product);
    toast.success(`${product.name} added to cart!`, {
      position: "top-center",
      autoClose: 1800,
      theme: "colored",
    });
  };

  const handleBuyNow = () => {
    if (!user) {
      toast.warning("Please login first!", {
        position: "top-center",
        autoClose: 2500,
        theme: "colored",
      });
      setTimeout(() => navigate("/login"), 2500);
      return;
    }
    setShowModal(true);
  };

  const confirmBuyNow = () => {
    setShowModal(false);
    navigate("/checkout", { state: { product, buyNow: true } });
  };

  const cancelBuyNow = () => setShowModal(false);

  // wishlist toggle with toast + small CSS animation (class 'pop' handled in CSS)
  const toggleWishlist = () => {
    const exists = wishlist.some((i) => i.id === product.id);

    if (exists) {
      removeFromWishlist(product.id);
      toast.info("Removed from wishlist", { position: "top-center", autoClose: 1100 });
    } else {
      addToWishlist(product);
      toast.success("Added to wishlist", { position: "top-center", autoClose: 1100 });
    }
  };

  return (
    <div className="product-review-container">
      <div className="combined-card">
        <div className="product-details-card">
          <button className="back-btn inside" onClick={() => navigate(-1)}>
            ← Back
          </button>

          {/* Heart icon (same style/behaviour as products list) */}
          <button
            className={`wishlist-heart-btn ${
              wishlist.some((i) => i.id === product.id) ? "active pop" : "pop"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist();
            }}
            aria-label="Toggle wishlist"
          >
            <FaHeart />
          </button>

          <img src={product.image} alt={product.name} />

          <div className="product-info">
            <div className="product-title-rating">
              <h2>{product.name}</h2>

              {averageRating ? (
                <div className="rating-display">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      size={18}
                      className={`star ${
                        star <= Math.round(averageRating) ? "selected" : ""
                      }`}
                    />
                  ))}
                  <span className="rating-text">
                    {averageRating} / 5 ({totalReviews} review
                    {totalReviews !== 1 ? "s" : ""})
                  </span>
                </div>
              ) : (
                <p className="no-rating">No ratings yet</p>
              )}
            </div>

            <p>{product.description}</p>
            <p className="price">₹{product.price}</p>

            <div className="product-buttons">
              <button className="add-to-cart-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>

              <button className="buy-now-btn" onClick={handleBuyNow}>
                Buy Now
              </button>
            </div>
          </div>
        </div>

        <Review productId={product.id} />
      </div>

      {showModal && (
        <div className="modal-overlay fade-in">
          <div className="modal-box pop-in">
            <p>
              Are you sure you want to buy <strong>{product.name}</strong>?
            </p>
            <div className="modal-buttons">
              <button className="confirm-btn" onClick={confirmBuyNow}>
                Yes
              </button>
              <button className="cancel-btn" onClick={cancelBuyNow}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}

export default ProductDetails;

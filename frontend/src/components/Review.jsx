import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { FaStar } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import "../components/Review.css";

function Review({ productId }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState("");
  const [rating, setRating] = useState(0);
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editRating, setEditRating] = useState(0);

  // normalize productId to string key to avoid numeric/string inconsistencies
  const productKey = productId !== undefined && productId !== null ? String(productId) : "unknown";

  // safe localStorage read
  const readStoredReviews = () => {
    try {
      const stored = JSON.parse(localStorage.getItem("reviews")) || {};
      const list = stored[productKey] || [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      console.error("Failed to read reviews from localStorage:", err);
      return [];
    }
  };

  // safe localStorage write
  const writeStoredReviews = (updatedReviews) => {
    try {
      const stored = JSON.parse(localStorage.getItem("reviews")) || {};
      stored[productKey] = updatedReviews;
      localStorage.setItem("reviews", JSON.stringify(stored));
      return true;
    } catch (err) {
      console.error("Failed to save reviews to localStorage:", err);
      toast.error("Unable to save review (storage error).", {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: true,
        theme: "colored",
      });
      return false;
    }
  };

  // Load reviews from localStorage when productKey changes
  useEffect(() => {
    const current = readStoredReviews();
    setReviews(current);
  }, [productKey]);

  // Post a new review
  const handlePostReview = (e) => {
    e.preventDefault();

    if (!user) {
      toast.warning("Please login first to post a review!", {
        position: "top-center",
        autoClose: 2500,
        hideProgressBar: true,
        theme: "colored",
      });
      setTimeout(() => navigate("/login"), 2500);
      return;
    }

    if (!newReview.trim() || rating === 0) {
      toast.error("Please add a review and select rating!", {
        position: "top-center",
        autoClose: 2000,
        hideProgressBar: true,
        theme: "colored",
      });
      return;
    }

    const newReviewObj = {
      id: Date.now(),
      text: newReview.trim(),
      rating,
      user: user.name || "Anonymous",
      email: user.email || "",
      date: new Date().toLocaleString(),
    };

    const updatedReviews = [newReviewObj, ...reviews];
    setReviews(updatedReviews);

    // Save and dispatch; if saving fails, rollback state and inform user
    const ok = writeStoredReviews(updatedReviews);
    if (!ok) {
      setReviews(reviews); // rollback
      return;
    }

    // Notify other components (Products.jsx, ProductDetails.jsx) to recalc
    window.dispatchEvent(new Event("reviewsUpdated"));

    // Reset form
    setNewReview("");
    setRating(0);

    toast.success("Review posted successfully!", {
      position: "top-center",
      autoClose: 1800,
      hideProgressBar: true,
      theme: "colored",
    });
  };

  // Delete a review
  const handleDelete = (id) => {
    const updated = reviews.filter((r) => r.id !== id);
    setReviews(updated);
    const ok = writeStoredReviews(updated);
    if (!ok) {
      setReviews(readStoredReviews()); // reload from storage if write failed
      return;
    }

    window.dispatchEvent(new Event("reviewsUpdated"));
    toast.info("Review deleted!", {
      position: "top-center",
      autoClose: 1500,
      hideProgressBar: true,
      theme: "colored",
    });
  };

  // Start editing
  const startEdit = (review) => {
    setEditId(review.id);
    setEditText(review.text);
    setEditRating(review.rating);
  };

  // Submit edit
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editText.trim() || editRating === 0) {
      toast.error("Please add text and select rating!", {
        position: "top-center",
        autoClose: 2000,
        hideProgressBar: true,
        theme: "colored",
      });
      return;
    }

    const updatedReviews = reviews.map((r) =>
      r.id === editId ? { ...r, text: editText.trim(), rating: editRating } : r
    );
    setReviews(updatedReviews);

    const ok = writeStoredReviews(updatedReviews);
    if (!ok) {
      setReviews(readStoredReviews());
      return;
    }

    window.dispatchEvent(new Event("reviewsUpdated"));
    setEditId(null);
    setEditText("");
    setEditRating(0);

    toast.success("Review updated successfully!", {
      position: "top-center",
      autoClose: 1500,
      hideProgressBar: true,
      theme: "colored",
    });
  };

  return (
    <div className="review-section">
      <h3>Customer Reviews</h3>

      {/* Review Form */}
      <form className="review-form" onSubmit={handlePostReview}>
        <div className="rating-stars" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <FaStar
              key={star}
              size={22}
              className={`star ${star <= rating ? "selected" : ""}`}
              onClick={() => setRating(star)}
              style={{ cursor: "pointer" }}
              aria-checked={star === rating}
              role="radio"
            />
          ))}
        </div>

        <textarea
          placeholder={user ? "Write your review here..." : "Login to share your experience..."}
          value={newReview}
          onChange={(e) => setNewReview(e.target.value)}
          disabled={!user}
        />
        <button type="submit" className="review-btn" disabled={!user}>
          Post Review
        </button>
      </form>

      {/* List of Reviews */}
      <div className="review-list">
        {reviews.length > 0 ? (
          reviews.map((r) => (
            <div className="review-card" key={r.id}>
              <div className="review-header">
                <p className="review-user">{r.user}</p>
                <div className="review-stars" aria-hidden>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                      key={star}
                      size={16}
                      className={`star ${star <= r.rating ? "selected" : ""}`}
                    />
                  ))}
                </div>
              </div>

              {editId === r.id ? (
                <form className="edit-form" onSubmit={handleEditSubmit}>
                  <div className="rating-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FaStar
                        key={star}
                        size={18}
                        className={`star ${star <= editRating ? "selected" : ""}`}
                        onClick={() => setEditRating(star)}
                        style={{ cursor: "pointer" }}
                      />
                    ))}
                  </div>
                  <textarea value={editText} onChange={(e) => setEditText(e.target.value)} />
                  <button type="submit" className="save-btn">Save</button>
                  <button type="button" className="cancel-btn" onClick={() => setEditId(null)}>Cancel</button>
                </form>
              ) : (
                <>
                  <p className="review-text">{r.text}</p>
                  <p className="review-date">{r.date}</p>
                  {user && user.email === r.email && (
                    <div className="review-actions">
                      <button className="edit-btn" onClick={() => startEdit(r)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete(r.id)}>Delete</button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))
        ) : (
          <p className="no-reviews">No reviews yet. Be the first to review!</p>
        )}
      </div>

      <ToastContainer />
    </div>
  );
}

export default Review;

import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { ToastContainer, toast } from "react-toastify";
import { FaStar, FaHeart, FaTh, FaBars } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import "../styles/Products.css";

function Products() {
  const {
    addToCart,
    wishlist,
    addToWishlist,
    removeFromWishlist,
    vendorProducts,
  } = useContext(StoreContext);

  const { user } = useAuth();
  const navigate = useNavigate();

  const [ratings, setRatings] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortOption, setSortOption] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [priceRange, setPriceRange] = useState(1000);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  // Default Handmade Products
  const defaultProducts = [
    {
      id: 1,
      name: "Handcrafted Clay Vase",
      price: 450,
      description: "Beautifully handcrafted clay vase.",
      image: "hero-img.jpg",
      category: "Home Decor",
    },
    {
      id: 2,
      name: "Wooden Jewelry Box",
      price: 799,
      description: "Elegant wooden jewelry box.",
      image: "feature1.jpg",
      category: "Accessories",
    },
    {
      id: 3,
      name: "Handwoven Basket",
      price: 320,
      description: "Eco-friendly handwoven basket.",
      image: "feature2.jpg",
      category: "Home Decor",
    },
    {
      id: 4,
      name: "Embroidered Cushion Cover",
      price: 260,
      description: "Colorful embroidered cushion cover.",
      image: "feature3.jpg",
      category: "Textiles",
    },
  ];

  // ⭐ MERGE vendor products with default products
  const products = [...defaultProducts, ...vendorProducts];

  // CALCULATE RATINGS
  const calculateRatings = () => {
    const storedReviews = JSON.parse(localStorage.getItem("reviews")) || {};
    const avgRatings = {};

    products.forEach((product) => {
      const productReviews = storedReviews[product.id] || [];
      if (productReviews.length > 0) {
        const total = productReviews.reduce((sum, r) => sum + r.rating, 0);
        avgRatings[product.id] = {
          average: (total / productReviews.length).toFixed(1),
        };
      } else {
        avgRatings[product.id] = { average: null };
      }
    });

    setRatings(avgRatings);
  };

  useEffect(() => {
    calculateRatings();
    const handleUpdate = () => calculateRatings();
    window.addEventListener("reviewsUpdated", handleUpdate);
    return () => window.removeEventListener("reviewsUpdated", handleUpdate);
  }, [vendorProducts]);

  // FILTER + SORT
  const filteredProducts = products
    .filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((item) => (category === "All" ? true : item.category === category))
    .filter((item) => item.price <= priceRange)
    .sort((a, b) => {
      if (sortOption === "price-low-high") return a.price - b.price;
      if (sortOption === "price-high-low") return b.price - a.price;
      if (sortOption === "rating-high-low") {
        const A = ratings[a.id]?.average || 0;
        const B = ratings[b.id]?.average || 0;
        return B - A;
      }
      return 0;
    });

  // Pagination
  const lastIndex = currentPage * itemsPerPage;
  const firstIndex = lastIndex - itemsPerPage;
  const currentProducts = filteredProducts.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  // ADD TO CART
  const handleAddToCart = (item) => {
    if (!user) {
      toast.warning("Please login first!", {
        position: "top-center",
        autoClose: 1500,
        theme: "colored",
      });
      return setTimeout(() => navigate("/login"), 1500);
    }
    addToCart(item);
    toast.success(`${item.name} added to your cart!`);
  };

  // WISHLIST TOGGLE
  const handleWishlistToggle = (item) => {
    if (wishlist.some((w) => w.id === item.id)) {
      removeFromWishlist(item.id);
    } else {
      addToWishlist(item);
    }
  };

  return (
    <div className="products-page">
      <ToastContainer />

      <h2>Our Handmade Collection</h2>
      <p>Explore unique creations made with love and skill.</p>

      {/* FILTERS */}
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <select
          className="category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All</option>
          <option>Home Decor</option>
          <option>Accessories</option>
          <option>Textiles</option>
        </select>

        <select
          className="sort-select"
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="">Sort By</option>
          <option value="price-low-high">Price: Low → High</option>
          <option value="price-high-low">Price: High → Low</option>
          <option value="rating-high-low">Rating: High → Low</option>
        </select>

        <div className="price-range">
          <label>Max Price: ₹{priceRange}</label>
          <input
            type="range"
            min="100"
            max="2000"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
          />
        </div>

        <div className="view-buttons">
          <FaTh
            className={viewMode === "grid" ? "active" : ""}
            onClick={() => setViewMode("grid")}
          />
          <FaBars
            className={viewMode === "list" ? "active" : ""}
            onClick={() => setViewMode("list")}
          />
        </div>
      </div>

      {/* PRODUCTS GRID */}
      <div className={`products-grid ${viewMode}`}>
        {currentProducts.map((item) => (
          <div className="product-card" key={item.id}>
            <FaHeart
              className={`wishlist-icon ${
                wishlist.some((w) => w.id === item.id) ? "active" : ""
              }`}
              onClick={() => handleWishlistToggle(item)}
            />

            <img
              src={item.image}
              alt={item.name}
              onClick={() => navigate(`/product/${item.id}`)}
            />

            <h3>{item.name}</h3>
            <p>{item.description}</p>
            <p className="price">₹{item.price}</p>

            {/* RATING */}
            {ratings[item.id]?.average ? (
              <div className="rating-display">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    className={
                      star <= Math.round(ratings[item.id].average)
                        ? "selected"
                        : ""
                    }
                  />
                ))}
                <span>{ratings[item.id].average} / 5</span>
              </div>
            ) : (
              <p>No Ratings</p>
            )}

            <button onClick={() => handleAddToCart(item)}>
              Add to Cart
            </button>
          </div>
        ))}
      </div>

      {/* PAGINATION */}
      <div className="pagination">
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            className={currentPage === i + 1 ? "active" : ""}
            onClick={() => setCurrentPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Products;

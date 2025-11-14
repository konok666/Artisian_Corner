import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Home.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h5>WELCOME TO</h5>
          <h1>Artisan’s Corner</h1>
          <p>
            Discover a marketplace where creativity meets craftsmanship. Shop
            unique handmade products made with love by local artisans.
          </p>
          <button className="shop-btn" onClick={() => navigate("/products")}>
            SHOP NOW
          </button>
        </div>
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"
            alt="Artisan family"
          />
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="featured-section">
        <h4>CHECK NOW!</h4>
        <h2>Our Featured Collections</h2>
        <div className="product-list">
          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1587574293340-e0011c1a3ab3?auto=format&fit=crop&w=500&q=80"
              alt="Handmade Jewelry"
            />
            <h3>Handmade Jewelry</h3>
            <p>₹1,499.00</p>
          </div>
          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1584277260509-7e8d8d6d49e6?auto=format&fit=crop&w=500&q=80"
              alt="Clay Pottery"
            />
            <h3>Clay Pottery</h3>
            <p>₹899.00</p>
          </div>
          <div className="product-card">
            <img
              src="https://images.unsplash.com/photo-1590080875832-13e3d66a1d2d?auto=format&fit=crop&w=500&q=80"
              alt="Handwoven Bag"
            />
            <h3>Handwoven Bag</h3>
            <p>₹1,199.00</p>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="service-card">
          <i className="fas fa-shipping-fast"></i>
          <p>Super Fast and Free Delivery</p>
        </div>
        <div className="service-card">
          <i className="fas fa-shield-alt"></i>
          <p>Super Secure Payment System</p>
        </div>
        <div className="service-card">
          <i className="fas fa-undo"></i>
          <p>Money-back Guarantee</p>
        </div>
        <div className="service-card">
          <i className="fas fa-box"></i>
          <p>Non-contact Shipping</p>
        </div>
      </section>
    </div>
  );
};

export default Home;

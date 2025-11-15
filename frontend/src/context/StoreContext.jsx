// StoreContext.js
import React, { createContext, useEffect, useState } from "react";

export const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  /* ------------------------------------
     CART (Global + Persistent)
  ------------------------------------ */
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("cartItems");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("cartItems", JSON.stringify(cartItems));
    } catch (err) {
      console.error("Failed to save cart:", err);
    }
  }, [cartItems]);

  // Add item to cart
  const addToCart = (product) => {
    setCartItems((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) =>
          p.id === product.id
            ? { ...p, quantity: (p.quantity || 1) + 1 }
            : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((p) => p.id !== id));
  };

  const decreaseQuantity = (id) => {
    setCartItems((prev) =>
      prev
        .map((p) =>
          p.id === id
            ? { ...p, quantity: Math.max((p.quantity || 1) - 1, 0) }
            : p
        )
        .filter((p) => (p.quantity || 0) > 0)
    );
  };

  const clearCart = () => setCartItems([]);
  const removeSingleItem = (id) =>
    setCartItems((prev) => prev.filter((p) => p.id !== id));

  const getTotalPrice = () =>
    cartItems
      .reduce(
        (acc, item) => acc + item.price * (item.quantity || 1),
        0
      )
      .toFixed(2);

  /* ------------------------------------
     WISHLIST (Global + Persistent)
  ------------------------------------ */
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem("wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
    } catch (err) {
      console.error("Failed to save wishlist:", err);
    }
  }, [wishlist]);

  // Add to wishlist
  const addToWishlist = (product) => {
    setWishlist((prev) => {
      if (prev.some((p) => p.id === product.id)) return prev;
      return [...prev, product];
    });
  };

  // Remove from wishlist
  const removeFromWishlist = (id) => {
    setWishlist((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <StoreContext.Provider
      value={{
        // CART
        cartItems,
        addToCart,
        removeFromCart,
        decreaseQuantity,
        clearCart,
        removeSingleItem,
        getTotalPrice,

        // WISHLIST
        wishlist,
        addToWishlist,
        removeFromWishlist,
      }}
    >
      
      {children}
    </StoreContext.Provider>
  );
};

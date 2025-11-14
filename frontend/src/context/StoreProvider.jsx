import React, { createContext, useState } from "react";

export const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]); // ✅ add this

  const addToCart = (product) => setCart((prev) => [...prev, product]);
  const removeFromCart = (id) =>
    setCart((prev) => prev.filter((item) => item.id !== id));
  const clearCart = () => setCart([]);

  const addProduct = (product) => setProducts((prev) => [...prev, product]); // for VendorDashboard

  return (
    <StoreContext.Provider
      value={{ cart, addToCart, removeFromCart, clearCart, products, addProduct }}
    >
      {children}
    </StoreContext.Provider>
  );
};

import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  // ========== USER STATE ==========
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  // ========== VENDOR STATE ==========
  const [vendor, setVendor] = useState(() => {
    const storedVendor = localStorage.getItem("vendor");
    return storedVendor ? JSON.parse(storedVendor) : null;
  });

  const [loading, setLoading] = useState(true);

  // Load user & vendor from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedVendor = localStorage.getItem("vendor");

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedVendor) setVendor(JSON.parse(storedVendor));

    setLoading(false);
  }, []);

  // Persist user changes to localStorage automatically
  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  // Persist vendor changes to localStorage automatically
  useEffect(() => {
    if (vendor) localStorage.setItem("vendor", JSON.stringify(vendor));
    else localStorage.removeItem("vendor");
  }, [vendor]);

  // ========== USER LOGIN ==========
  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      const normalizedUser = {
        ...foundUser,
        role: foundUser.role?.toLowerCase(),
      };

      setUser(normalizedUser);
      localStorage.setItem("user", JSON.stringify(normalizedUser));
      return true;
    }

    return false;
  };

  // ========== REGISTER (OPTIONAL) ==========
  const registerUser = (newUser) => {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  // ========== VENDOR LOGIN ==========
  const vendorLogin = (data) => {
    // data = vendor object from backend or registration
    setVendor(data);
    localStorage.setItem("vendor", JSON.stringify(data));
    return true;
  };

  // ========== LOGOUT BOTH ==========
  const logout = () => {
    setUser(null);
    setVendor(null);
    localStorage.removeItem("user");
    localStorage.removeItem("vendor");
  };

  // ========== UPDATE USER (Customer/Standard User) ==========
  const updateUserProfile = (updatedData) => {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const updatedUser = {
      ...(user || {}),
      ...updatedData,
      email: (updatedData && updatedData.email) || (user && user.email),
    };

    if (updatedUser.role) {
      updatedUser.role = updatedUser.role.toLowerCase();
    }

    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    const updatedUsers = users.map((u) => (u.email === updatedUser.email ? updatedUser : u));
    const found = users.some((u) => u.email === updatedUser.email);
    if (!found) updatedUsers.push(updatedUser);

    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  // ========== UPDATE VENDOR (FIXED) ==========
  const updateVendorProfile = (updatedData) => {
    // 1. Update the VENDOR state and localStorage
    setVendor(updatedData);
    localStorage.setItem("vendor", JSON.stringify(updatedData));
    
    // 2. SYNCHRONIZE: Update the main USER state if the vendor is currently logged in as a user.
    // This merges the updated vendor data into the existing user object, 
    // ensuring global identity consistency.
    if (user && user.email === updatedData.email) {
      const synchronizedUser = {
        ...user,
        ...updatedData, // Merge new vendor data (name, email, shopName, etc.)
      };
      // Note: No need to call setUser directly, as the useEffect below handles persistence.
      setUser(synchronizedUser); 
    }
    
    // 3. Update the global 'users' list in localStorage if the vendor is a registered user
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const updatedUsers = users.map((u) => 
        (u.email === updatedData.email) 
            ? {...u, ...updatedData} // Merge and update the vendor entry in the global user list
            : u
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        vendor,
        login,
        registerUser,
        vendorLogin,
        logout,
        loading,
        updateUserProfile,
        updateVendorProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
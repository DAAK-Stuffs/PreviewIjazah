// Auth Context untuk manage authentication state
import React, { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { ADMIN_EMAILS, ADMIN_DOMAINS, STUDENT_DOMAIN } from "../config/config";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        
        // Check if picture cache is still valid (24 hours)
        if (parsedUser.pictureExpiry && Date.now() > parsedUser.pictureExpiry) {
          // Picture cache expired, remove it untuk refresh nanti
          parsedUser.picture = null;
          parsedUser.pictureExpiry = null;
        }
        
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing saved user:", error);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = (credential) => {
    try {
      // Decode JWT token dari Google
      const decoded = jwtDecode(credential);

      // Tentukan role berdasarkan email
      const role = determineRole(decoded.email);

      const userData = {
        email: decoded.email,
        name: decoded.name,
        picture: decoded.picture,
        role: role,
        token: credential,
        pictureExpiry: Date.now() + 24 * 60 * 60 * 1000, // Cache picture untuk 24 jam
      };

      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      return userData;
    } catch (error) {
      console.error("Login error:", error);
      throw new Error("Failed to login");
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  // Fungsi untuk menentukan role berdasarkan email
  const determineRole = (email) => {
    // Cek apakah email ada di list admin
    if (ADMIN_EMAILS.includes(email)) {
      return "admin";
    }

    // Cek domain email
    const emailDomain = email.split("@")[1];

    if (ADMIN_DOMAINS.includes(emailDomain)) {
      return "admin";
    }

    // Mahasiswa: email students.amikom.ac.id
    if (emailDomain === STUDENT_DOMAIN) {
      return "mahasiswa";
    }

    // Default: mahasiswa
    return "mahasiswa";
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    isMahasiswa: user?.role === "mahasiswa",
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Initializing...</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

import React from "react";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // LoginPage akan muncul dari App.jsx
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="error-container" style={{ margin: "2rem" }}>
        <p className="error-message">⛔ Akses Ditolak</p>
        <p>
          Anda tidak memiliki akses ke halaman ini. Halaman ini hanya untuk
          Admin.
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

// src/App.js - Simplified
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "./contexts/AdminAuthContext";
import AdminLoginScreen from "./screens/AdminLoginScreen";
import AdminDashboard from "./screens/AdminDashboard";
import { ToastProvider } from "./contexts/ToastContext";
import "./styles/globals.css";

const AppRoutes = () => {
  const { admin, loading } = useAdminAuth();
  console.log("Admin user:", admin);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={!admin ? <AdminLoginScreen /> : <Navigate to="/" />}
      />
      <Route
        path="/"
        element={admin ? <AdminDashboard /> : <Navigate to="/login" />}
      />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <ToastProvider>
        <AdminAuthProvider>
          <AppRoutes />
        </AdminAuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;

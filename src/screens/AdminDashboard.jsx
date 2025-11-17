// src/screens/AdminDashboard.js
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  Utensils,
  Store,
  Users,
  DollarSign,
  Package,
  TrendingUp,
  ChefHat,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import FoodsManagement from "../components/FoodsManagement/FoodsManagement";
import RestaurantsManagement from "../components/RestaurantsManagement/RestaurantsManagement";
import Analytics from "../components/Analytics";
import OrdersManagement from "../components/OrdersManagement";
import logo from "../assets/logo.png";

const AdminDashboard = () => {
  const { admin, signOut } = useAdminAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalFoods: 0,
    totalRestaurants: 0,
  });

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setStats({
      totalOrders: 1247,
      totalRevenue: 45289.5,
      totalFoods: 72,
      totalRestaurants: 8,
    });
  };

  const StatCard = ({ icon: Icon, label, value, change }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <p
              className={`text-sm ${
                change > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {change > 0 ? "+" : ""}
              {change}% from last month
            </p>
          )}
        </div>
        <div className="p-3 bg-blue-50 rounded-lg">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
      </div>
    </motion.div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-3xl font-bold text-gray-900">
                Dashboard Overview
              </h1>
              <p className="text-gray-600 mt-2">Welcome back, {admin?.email}</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={Package}
                label="Total Orders"
                value={stats.totalOrders.toLocaleString()}
                change={12.5}
              />
              <StatCard
                icon={DollarSign}
                label="Total Revenue"
                value={`$${stats.totalRevenue.toLocaleString()}`}
                change={8.2}
              />
              <StatCard
                icon={Utensils}
                label="Food Items"
                value={stats.totalFoods}
                change={5.7}
              />
              <StatCard
                icon={Store}
                label="Restaurants"
                value={stats.totalRestaurants}
                change={2.3}
              />
            </div>

            <Analytics />
          </div>
        );
      case "foods":
        return <FoodsManagement />;
      case "restaurants":
        return <RestaurantsManagement />;
      case "orders":
        return <OrdersManagement />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            {logo ? (
              <div className="flex items-center space-x-3">
                <img
                  src={logo}
                  alt="FoodieDelight Logo"
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "block";
                  }}
                />
                <ChefHat className="w-8 h-8 text-blue-600 hidden" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Foodie</h1>
                  <p className="text-sm text-gray-500">Admin Portal</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <ChefHat className="w-8 h-8 text-blue-600" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Foodie</h1>
                  <p className="text-sm text-gray-500">Admin Portal</p>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {[
            { id: "dashboard", label: "Dashboard", icon: BarChart3 },
            { id: "foods", label: "Food Management", icon: Utensils },
            { id: "restaurants", label: "Restaurants", icon: Store },
            { id: "orders", label: "Orders", icon: Package },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id
                  ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={signOut}
            className="w-full flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>

      <div className="lg:ml-64">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 capitalize">
                {activeTab.replace("_", " ")}
              </h2>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {admin?.email}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {admin?.role}
                </p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {admin?.email?.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">{renderContent()}</main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;

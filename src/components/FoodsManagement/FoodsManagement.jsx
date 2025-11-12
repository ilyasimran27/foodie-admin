// src/components/FoodsManagement.js
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  ChevronDown,
  SlidersHorizontal,
  Check,
  Clock,
  Utensils,
  Building,
  Filter,
} from "lucide-react";
import { supabase } from "../../services/supabase";
import { useToast } from "../../contexts/ToastContext";
import DeleteConfirmation from "../shared/DeleteConfirmation";
import SearchBar from "./SearchBar";
import DropDown from "./DropDown";

const FoodsManagement = () => {
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingFood, setEditingFood] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    itemId: null,
    itemName: "",
    itemType: "food",
  });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    image: "",
    category: "",
    restaurant_id: "",
    preparation_time: "",
    spice_level: 1,
    ingredients: [],
    is_available: true,
  });

  const toast = useToast();

  useEffect(() => {
    fetchFoods();
    fetchRestaurants();
  }, []);

  const fetchFoods = async () => {
    try {
      console.log("🔄 Fetching foods...");
      const { data, error } = await supabase
        .from("foods")
        .select(
          `
        *,
        restaurants (
          name
        )
      `
        )
        .order("created_at", { ascending: false });

      console.log("📊 Foods fetch result:", { data, error });

      if (error) {
        console.error("❌ Error fetching foods:", error);
        throw error;
      }

      setFoods(data || []);
      console.log("✅ Foods loaded:", data?.length || 0);
    } catch (error) {
      console.error("💥 Error in fetchFoods:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from("restaurants")
        .select("id, name")
        .eq("is_active", true);

      if (error) throw error;
      setRestaurants(data || []);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    }
  };

  const filteredFoods = foods.filter((food) => {
    const matchesSearch =
      food.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      food.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      food.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRestaurant =
      !selectedRestaurant || food.restaurant_id === selectedRestaurant;

    const matchesCategory =
      !selectedCategory || food.category === selectedCategory;

    const matchesAvailability =
      availabilityFilter === "all" ||
      (availabilityFilter === "available" && food.is_available) ||
      (availabilityFilter === "unavailable" && !food.is_available);

    return (
      matchesSearch &&
      matchesRestaurant &&
      matchesCategory &&
      matchesAvailability
    );
  });

  const restaurantOptions = [
    { value: "", label: "All Restaurants" },
    ...restaurants.map((restaurant) => ({
      value: restaurant.id,
      label: restaurant.name,
    })),
  ];

  const availableCategories = [...new Set(foods.map((food) => food.category))];
  const categoryOptions = [
    { value: "", label: "All Categories" },
    ...availableCategories.map((category) => ({
      value: category,
      label: category.charAt(0).toUpperCase() + category.slice(1),
    })),
  ];

  const availabilityOptions = [
    { value: "all", label: "All Status" },
    { value: "available", label: "Available Only" },
    { value: "unavailable", label: "Unavailable Only" },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const foodData = {
        ...formData,
        price: parseFloat(formData.price),
        preparation_time: parseInt(formData.preparation_time),
        spice_level: parseInt(formData.spice_level),
      };

      console.log("🔄 Saving food:", foodData);

      let result;
      if (editingFood) {
        result = await supabase
          .from("foods")
          .update(foodData)
          .eq("id", editingFood.id);
      } else {
        result = await supabase.from("foods").insert([foodData]).select();
      }

      console.log("📊 Save result:", result);

      if (result.error) throw result.error;

      setShowForm(false);
      setEditingFood(null);
      setFormData({
        title: "",
        description: "",
        price: "",
        image: "",
        category: "",
        restaurant_id: "",
        preparation_time: "",
        spice_level: 1,
        ingredients: [],
        is_available: true,
      });

      await fetchFoods();
      toast.success("Food item saved successfully!", {
        duration: 3000,
      });
    } catch (error) {
      toast.error("Failed to save food item: " + error.message, {
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (food) => {
    setEditingFood(food);
    setFormData({
      title: food.title,
      description: food.description,
      price: food.price.toString(),
      image: food.image,
      category: food.category,
      restaurant_id: food.restaurant_id,
      preparation_time: food.preparation_time.toString(),
      spice_level: food.spice_level,
      ingredients: food.ingredients || [],
      is_available: food.is_available,
    });
    setShowForm(true);
  };

  const handleDeleteClick = (food) => {
    setDeleteModal({
      isOpen: true,
      itemId: food.id,
      itemName: food.title,
      itemType: "food",
    });
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      const { error } = await supabase
        .from("foods")
        .delete()
        .eq("id", deleteModal.itemId);

      if (error) throw error;

      fetchFoods();

      setDeleteModal({
        isOpen: false,
        itemId: null,
        itemName: "",
        itemType: "",
      });
      toast.success("Food item deleted successfully!");
    } catch (error) {
      console.error("Error deleting food:", error);
      toast.error("Failed to delete food item: " + error.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCloseDeleteModal = () => {
    if (!deleteLoading) {
      setDeleteModal({
        isOpen: false,
        itemId: null,
        itemName: "",
        itemType: "",
      });
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedRestaurant("");
    setSelectedCategory("");
    setAvailabilityFilter("all");
  };

  const hasActiveFilters =
    searchTerm ||
    selectedRestaurant ||
    selectedCategory ||
    availabilityFilter !== "all";

  const categories = [
    "desi",
    "chinese",
    "bbq",
    "sweets",
    "italian",
    "fast food",
    "seafood",
    "beverages",
    "appetizers",
    "vegetarian",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Food Management</h1>
          <p className="text-gray-600 mt-2">
            Manage all food items in the system
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/25"
        >
          <Plus className="w-5 h-5" />
          <span>Add New Food</span>
        </motion.button>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex-1 w-full lg:max-w-md">
              <SearchBar
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search foods by name, description, or category..."
              />
            </div>

            <div className="flex items-center gap-3 w-full lg:w-auto">
              {hasActiveFilters && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  <X className="w-4 h-4" />
                  <span>Clear All</span>
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 rounded-xl border transition-all duration-200 flex items-center space-x-2 ${
                  showFilters || hasActiveFilters
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25 border-blue-500"
                    : "border-gray-300 text-gray-600 hover:border-gray-400 bg-white"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showFilters ? "rotate-180" : ""
                  }`}
                />
              </motion.button>
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <DropDown
                      label="Restaurant"
                      value={selectedRestaurant}
                      onChange={setSelectedRestaurant}
                      options={restaurantOptions}
                      placeholder="All Restaurants"
                      icon={Building}
                      type="restaurant"
                    />

                    <DropDown
                      label="Category"
                      value={selectedCategory}
                      onChange={setSelectedCategory}
                      options={categoryOptions}
                      placeholder="All Categories"
                      icon={Utensils}
                      type="category"
                    />

                    <DropDown
                      label="Availability"
                      value={availabilityFilter}
                      onChange={setAvailabilityFilter}
                      options={availabilityOptions}
                      placeholder="All Status"
                      icon={Clock}
                      type="availability"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 pt-2"
            >
              {searchTerm && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center px-3 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25"
                >
                  🔍 {searchTerm}
                  <button
                    onClick={() => setSearchTerm("")}
                    className="ml-2 hover:bg-blue-400 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              )}
              {selectedRestaurant && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center px-3 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-500/25"
                >
                  🏢{" "}
                  {restaurants.find((r) => r.id === selectedRestaurant)?.name}
                  <button
                    onClick={() => setSelectedRestaurant("")}
                    className="ml-2 hover:bg-green-400 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              )}
              {selectedCategory && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center px-3 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/25"
                >
                  🍽️ {selectedCategory}
                  <button
                    onClick={() => setSelectedCategory("")}
                    className="ml-2 hover:bg-purple-400 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              )}
              {availabilityFilter !== "all" && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="inline-flex items-center px-3 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25"
                >
                  {availabilityFilter === "available"
                    ? "✅ Available"
                    : "❌ Unavailable"}
                  <button
                    onClick={() => setAvailabilityFilter("all")}
                    className="ml-2 hover:bg-orange-400 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.span>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <p className="text-sm text-gray-600">
          Showing{" "}
          <span className="font-semibold text-blue-600">
            {filteredFoods.length}
          </span>{" "}
          of <span className="font-semibold text-gray-900">{foods.length}</span>{" "}
          food items
        </p>
        {filteredFoods.length === 0 && foods.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-sm text-orange-600 bg-orange-50 px-4 py-2 rounded-xl border border-orange-200"
          >
            ⚠️ No foods match your current filters
          </motion.p>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {editingFood ? "Edit Food Item" : "Add New Food Item"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Food Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preparation Time (minutes) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.preparation_time}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        preparation_time: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Restaurant *
                  </label>
                  <select
                    required
                    value={formData.restaurant_id}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        restaurant_id: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Restaurant</option>
                    {restaurants.map((restaurant) => (
                      <option key={restaurant.id} value={restaurant.id}>
                        {restaurant.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Spice Level
                  </label>
                  <select
                    value={formData.spice_level}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        spice_level: parseInt(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {[1, 2, 3, 4, 5].map((level) => (
                      <option key={level} value={level}>
                        {"🌶️".repeat(level)} Level {level}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  rows="3"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image URL *
                </label>
                <input
                  type="url"
                  required
                  value={formData.image}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, image: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_available"
                  checked={formData.is_available}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      is_available: e.target.checked,
                    }))
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="is_available" className="text-sm text-gray-700">
                  Available for ordering
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingFood(null);
                    setFormData({
                      title: "",
                      description: "",
                      price: "",
                      image: "",
                      category: "",
                      restaurant_id: "",
                      preparation_time: "",
                      spice_level: 1,
                      ingredients: [],
                      is_available: true,
                    });
                  }}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading
                    ? "Saving..."
                    : editingFood
                    ? "Update Food"
                    : "Add Food"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading foods...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Food Item
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Restaurant
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFoods.map((food) => (
                  <tr
                    key={food.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <img
                          src={food.image}
                          alt={food.title}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                        />
                        <div>
                          <div className="font-medium text-gray-900">
                            {food.title}
                          </div>
                          <div className="text-sm text-gray-500 line-clamp-1 max-w-xs">
                            {food.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                        {food.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {food.restaurants?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ${parseFloat(food.price).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          food.is_available
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {food.is_available ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleEdit(food)}
                          className="text-blue-600 hover:text-blue-900 transition-colors p-1 rounded hover:bg-blue-50"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(food)}
                          className="text-red-600 hover:text-red-900 transition-colors p-1 rounded hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <DeleteConfirmation
              isOpen={deleteModal.isOpen}
              onClose={handleCloseDeleteModal}
              onConfirm={handleConfirmDelete}
              title="Delete Food Item"
              description={`You are about to delete "${deleteModal.itemName}". This action will permanently remove this food item from the system.`}
              itemName={deleteModal.itemName}
              type="danger"
              isLoading={deleteLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default FoodsManagement;

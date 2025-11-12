import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MapPin,
  Phone,
  Star,
  X,
  Upload,
} from "lucide-react";
import { supabase } from "../../services/supabase";
import { useToast } from "../../contexts/ToastContext";
import AddEditResturantForm from "./AddEditResturantForm";
import DeleteConfirmation from "../shared/DeleteConfirmation";

const RestaurantsManagement = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    itemId: null,
    itemName: "",
    itemType: "restaurant",
  });
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    address: "",
    city: "",
    phone: "",
    email: "",
    delivery_time: "30-45",
    minimum_order: "0",
    delivery_fee: "2.99",
    is_active: true,
  });

  const toast = useToast();

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from("restaurants")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRestaurants(data || []);
    } catch (error) {
      console.error("Error fetching restaurants:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (restaurant) => {
    setEditingRestaurant(restaurant);
    setFormData({
      name: restaurant.name || "",
      description: restaurant.description || "",
      image: restaurant.image || "",
      address: restaurant.address || "",
      city: restaurant.city || "",
      phone: restaurant.phone || "",
      email: restaurant.email || "",
      delivery_time: restaurant.delivery_time || "30-45",
      minimum_order: restaurant.minimum_order?.toString() || "0",
      delivery_fee: restaurant.delivery_fee?.toString() || "2.99",
      is_active: restaurant.is_active ?? true,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const restaurantData = {
        ...formData,
        minimum_order: parseFloat(formData.minimum_order),
        delivery_fee: parseFloat(formData.delivery_fee),
      };

      let result;

      if (editingRestaurant) {
        result = await supabase
          .from("restaurants")
          .update(restaurantData)
          .eq("id", editingRestaurant.id)
          .select()
          .single();
      } else {
        result = await supabase
          .from("restaurants")
          .insert([restaurantData])
          .select()
          .single();
      }

      if (result.error) throw result.error;

      resetForm();

      fetchRestaurants();

      const action = editingRestaurant ? "updated" : "added";
      toast.success(`Restaurant ${action} successfully!`);
    } catch (error) {
      console.error(
        `Error ${editingRestaurant ? "updating" : "adding"} restaurant:`,
        error
      );
      toast.error(`Error ${action} restaurant: ` + error.message);
    } finally {
      setFormLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      image: "",
      address: "",
      city: "",
      phone: "",
      email: "",
      delivery_time: "30-45",
      minimum_order: "0",
      delivery_fee: "2.99",
      is_active: true,
    });
    setEditingRestaurant(null);
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleDeleteClick = (restaurant) => {
    setDeleteModal({
      isOpen: true,
      itemId: restaurant.id,
      itemName: restaurant.name,
      itemType: "restaurant",
    });
  };

  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      const { error } = await supabase
        .from("restaurants")
        .delete()
        .eq("id", deleteModal.itemId);

      if (error) throw error;

      fetchRestaurants();
      setDeleteModal({
        isOpen: false,
        itemId: null,
        itemName: "",
        itemType: "",
      });
      toast.success("Restaurant deleted successfully!");
    } catch (error) {
      console.error("Error deleting restaurant:", error);
      toast.error("Error deleting restaurant: " + error.message);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Restaurant Management
          </h1>
          <p className="text-gray-600 mt-2">
            Manage all restaurants in the system
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Restaurant</span>
        </motion.button>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search restaurants..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {showForm && (
        <AddEditResturantForm
          editingRestaurant={editingRestaurant}
          resetForm={resetForm}
          handleSubmit={handleSubmit}
          handleInputChange={handleInputChange}
          formData={formData}
          formLoading={formLoading}
        />
      )}

      {loading ? (
        <div className="bg-white rounded-xl p-8 text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading restaurants...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((restaurant) => (
            <motion.div
              key={restaurant.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <img
                src={
                  restaurant.image ||
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop"
                }
                alt={restaurant.name}
                className="w-full h-48 object-cover"
              />

              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-900">
                    {restaurant.name}
                  </h3>
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700">
                      {restaurant.rating || "4.5"}
                    </span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {restaurant.description || "No description available"}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span className="line-clamp-1">{restaurant.address}</span>
                  </div>
                  {restaurant.phone && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{restaurant.phone}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      restaurant.is_active
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {restaurant.is_active ? "Active" : "Inactive"}
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      onClick={() => handleEdit(restaurant)}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(restaurant)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <DeleteConfirmation
                      isOpen={deleteModal.isOpen}
                      onClose={handleCloseDeleteModal}
                      onConfirm={handleConfirmDelete}
                      title="Delete Restaurant"
                      description={`You are about to delete "${deleteModal.itemName}". This will permanently remove the restaurant and all its associated data.`}
                      itemName={deleteModal.itemName}
                      type="danger"
                      isLoading={deleteLoading}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantsManagement;

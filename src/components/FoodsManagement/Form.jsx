import React, { useState } from "react";
import { motion } from "framer-motion";
import { Edit, Link, Upload, X } from "lucide-react";
import { supabase } from "../../services/supabase";
import ImageEditor from "../shared/ImageEditor";
import { useToast } from "../../contexts/ToastContext";

const Form = ({
  editingFood,
  categories,
  restaurants,
  imageMode,
  setImageMode,
  uploadLoading,
  handleFileChange,
  loading,
  setShowForm,
  setEditingFood,
  formData,
  setFormData,
  handleSubmit,
}) => {
  const [showImageEditor, setShowImageEditor] = useState(false);
  const [tempImage, setTempImage] = useState("");
  const toast = useToast();

  const handleEditImage = () => {
    if (formData.image) {
      setTempImage(formData.image);
      setShowImageEditor(true);
    }
  };

  const handleSaveEditedImage = async (blob) => {
    try {
      const file = new File([blob], "edited-image.jpg", { type: "image/jpeg" });

      const fileExt = "jpg";
      const fileName = `${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
      const filePath = `food-images/${fileName}`;

      const { data, error } = await supabase.storage
        .from("food-images")
        .upload(filePath, file);

      if (error) throw error;

      const {
        data: { publicUrl },
      } = supabase.storage.from("food-images").getPublicUrl(filePath);

      setFormData((prev) => ({
        ...prev,
        image: publicUrl,
      }));

      setShowImageEditor(false);
      toast.success("Image edited and saved successfully!");
    } catch (error) {
      console.error("Error saving edited image:", error);
      toast.error("Failed to save edited image: " + error.message);
    }
  };
  return (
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
              Food Image *
            </label>

            <div className="flex space-x-2 mb-4">
              <button
                type="button"
                onClick={() => setImageMode("url")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all duration-200 ${
                  imageMode === "url"
                    ? "bg-blue-50 border-blue-500 text-blue-700"
                    : "border-gray-300 text-gray-600 hover:border-gray-400"
                }`}
              >
                <Link className="w-4 h-4" />
                <span>Image URL</span>
              </button>
              <button
                type="button"
                onClick={() => setImageMode("upload")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all duration-200 ${
                  imageMode === "upload"
                    ? "bg-blue-50 border-blue-500 text-blue-700"
                    : "border-gray-300 text-gray-600 hover:border-gray-400"
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Upload Image</span>
              </button>
            </div>

            {imageMode === "url" && (
              <div className="space-y-2">
                <input
                  type="url"
                  required
                  value={formData.image}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      image: e.target.value,
                    }))
                  }
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-gray-500">
                  Enter a direct image URL (JPEG, PNG, WebP recommended)
                </p>
              </div>
            )}

            {imageMode === "upload" && (
              <div className="space-y-3">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                    id="image-upload"
                    disabled={uploadLoading}
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer block"
                  >
                    {uploadLoading ? (
                      <div className="space-y-2">
                        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-sm text-gray-600">
                          Uploading image...
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            Click to upload image
                          </p>
                          <p className="text-xs text-gray-500">
                            JPEG, PNG, WebP (Max 5MB)
                          </p>
                        </div>
                      </div>
                    )}
                  </label>
                </div>

                {formData.image && (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm font-medium text-gray-700">
                      Preview:
                    </p>
                    <div className="flex items-center space-x-4">
                      <div className="relative inline-block">
                        <img
                          src={formData.image}
                          alt="Food preview"
                          className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, image: "" }))
                          }
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleEditImage}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit Image</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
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
              {loading ? "Saving..." : editingFood ? "Update Food" : "Add Food"}
            </button>
          </div>
        </form>
      </motion.div>
      {showImageEditor && (
        <ImageEditor
          image={tempImage}
          onSave={handleSaveEditedImage}
          onClose={() => setShowImageEditor(false)}
        />
      )}
    </div>
  );
};

export default Form;

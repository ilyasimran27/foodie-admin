import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, Trash2, Shield } from "lucide-react";

const DeleteConfirmation = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  description = "Are you sure you want to delete this item? This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  itemName = "",
  type = "danger",
  isLoading = false,
}) => {
  const getTypeConfig = () => {
    switch (type) {
      case "danger":
        return {
          gradient: "from-red-500 to-rose-600",
          light: "red",
          iconBg: "bg-red-50",
          iconColor: "text-red-600",
          button:
            "bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 shadow-lg shadow-red-500/25",
          border: "border-red-100",
          glow: "shadow-red-500/10",
        };
      case "warning":
        return {
          gradient: "from-amber-500 to-orange-600",
          light: "amber",
          iconBg: "bg-amber-50",
          iconColor: "text-amber-600",
          button:
            "bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-700 hover:to-orange-800 shadow-lg shadow-amber-500/25",
          border: "border-amber-100",
          glow: "shadow-amber-500/10",
        };
      default:
        return {
          gradient: "from-gray-500 to-slate-600",
          light: "gray",
          iconBg: "bg-gray-50",
          iconColor: "text-gray-600",
          button:
            "bg-gradient-to-r from-gray-600 to-slate-700 hover:from-gray-700 hover:to-slate-800 shadow-lg shadow-gray-500/25",
          border: "border-gray-100",
          glow: "shadow-gray-500/10",
        };
    }
  };

  const config = getTypeConfig();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 400,
                duration: 0.2,
              }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-auto overflow-hidden border border-gray-200/80"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config.gradient}`}
                />

                <div className="pt-6 pb-4 px-6">
                  <div className="flex items-start space-x-4">
                    <div
                      className={`p-3 rounded-xl ${config.iconBg} border ${config.border} shadow-sm`}
                    >
                      <div className="relative">
                        <AlertTriangle
                          className={`w-6 h-6 ${config.iconColor}`}
                        />
                        <Shield className="w-3 h-3 text-white absolute -top-1 -right-1" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                            {title}
                          </h3>
                          {itemName && (
                            <p className="text-sm text-gray-600 mt-1 font-medium">
                              "{itemName}"
                            </p>
                          )}
                        </div>

                        <button
                          onClick={onClose}
                          disabled={isLoading}
                          className="ml-4 p-2 hover:bg-gray-100 rounded-xl transition-all duration-200 disabled:opacity-50 group"
                        >
                          <X className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-1">
                <p className="text-gray-600 leading-relaxed text-[15px] tracking-wide">
                  {description}
                </p>

                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-gray-600 font-medium">
                      This action is permanent and cannot be reversed.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 p-6 bg-gray-50/80 border-t border-gray-200/60">
                <button
                  onClick={onClose}
                  disabled={isLoading}
                  className="flex-1 px-6 py-3.5 text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-200 font-semibold text-[15px] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md hover:border-gray-400"
                >
                  {cancelText}
                </button>

                <button
                  onClick={onConfirm}
                  disabled={isLoading}
                  className={`flex-1 px-6 py-3.5 text-white rounded-xl transition-all duration-200 font-semibold text-[15px] flex items-center justify-center space-x-2 ${config.button} disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl active:scale-[0.98]`}
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>{confirmText}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DeleteConfirmation;

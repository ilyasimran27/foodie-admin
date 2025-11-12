import React, { createContext, useContext, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = (toast) => {
    const id = Math.random().toString(36).substr(2, 9);
    const toastWithId = {
      id,
      type: "info",
      duration: 5000,
      ...toast,
    };

    setToasts((prev) => [...prev, toastWithId]);

    setTimeout(() => {
      removeToast(id);
    }, toastWithId.duration);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const toast = {
    success: (message, options = {}) =>
      addToast({ type: "success", message, ...options }),
    error: (message, options = {}) =>
      addToast({ type: "error", message, ...options }),
    warning: (message, options = {}) =>
      addToast({ type: "warning", message, ...options }),
    info: (message, options = {}) =>
      addToast({ type: "info", message, ...options }),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-full">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const ToastItem = ({ toast, removeToast }) => {
  const { id, type, message, duration } = toast;

  const getToastConfig = () => {
    const configs = {
      success: {
        icon: CheckCircle,
        bg: "bg-green-50 border-green-200",
        text: "text-green-800",
        iconColor: "text-green-500",
        progress: "bg-green-500",
      },
      error: {
        icon: XCircle,
        bg: "bg-red-50 border-red-200",
        text: "text-red-800",
        iconColor: "text-red-500",
        progress: "bg-red-500",
      },
      warning: {
        icon: AlertTriangle,
        bg: "bg-amber-50 border-amber-200",
        text: "text-amber-800",
        iconColor: "text-amber-500",
        progress: "bg-amber-500",
      },
      info: {
        icon: Info,
        bg: "bg-blue-50 border-blue-200",
        text: "text-blue-800",
        iconColor: "text-blue-500",
        progress: "bg-blue-500",
      },
    };
    return configs[type] || configs.info;
  };

  const config = getToastConfig();
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.9 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className={`relative p-4 rounded-xl border shadow-lg ${config.bg} backdrop-blur-sm bg-opacity-95`}
    >
      <motion.div
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: duration / 1000, ease: "linear" }}
        className={`absolute top-0 left-0 right-0 h-1 rounded-t-xl origin-left ${config.progress}`}
      />

      <div className="flex items-start space-x-3">
        <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${config.iconColor}`} />

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${config.text} leading-relaxed`}>
            {message}
          </p>
        </div>

        <button
          onClick={() => removeToast(id)}
          className="p-1 hover:bg-white/50 rounded-lg transition-colors flex-shrink-0"
        >
          <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
        </button>
      </div>
    </motion.div>
  );
};

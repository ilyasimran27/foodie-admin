import React from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
const DropDown = ({
  label,
  value,
  onChange,
  options,
  placeholder = "Select...",
  icon: Icon,
  type = "default",
}) => {
  const selectedOption = options?.find((opt) => opt.value === value);

  const getSelectStyles = () => {
    const baseStyles = `
        w-full px-4 py-3.5 rounded-xl border-2
        focus:ring-2 focus:ring-offset-1 focus:outline-none
        transition-all duration-300 ease-in-out appearance-none
        bg-white cursor-pointer font-medium
        ${Icon ? "pl-11" : "pl-4"}
      `;

    switch (type) {
      case "restaurant":
        return `
            ${baseStyles}
            border-blue-200 hover:border-blue-400 
            focus:border-blue-500 focus:ring-blue-200
            bg-gradient-to-r from-blue-50 to-white
            text-gray-800
          `;
      case "category":
        return `
            ${baseStyles}
            border-purple-200 hover:border-purple-400 
            focus:border-purple-500 focus:ring-purple-200
            bg-gradient-to-r from-purple-50 to-white
            text-gray-800
          `;
      case "availability":
        return `
            ${baseStyles}
            border-green-200 hover:border-green-400 
            focus:border-green-500 focus:ring-green-200
            bg-gradient-to-r from-green-50 to-white
            text-gray-800
          `;
      default:
        return `
            ${baseStyles}
            border-gray-200 hover:border-gray-400 
            focus:border-blue-500 focus:ring-blue-200
            bg-gradient-to-r from-gray-50 to-white
            text-gray-800
          `;
    }
  };

  const getIconColor = () => {
    switch (type) {
      case "restaurant":
        return "text-blue-500";
      case "category":
        return "text-purple-500";
      case "availability":
        return "text-green-500";
      default:
        return "text-gray-500";
    }
  };

  return (
    <div className="relative group">
      <label className="block text-sm font-semibold text-gray-700 mb-3 tracking-wide">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            className={`
                absolute left-4 top-1/2 transform -translate-y-1/2 
                w-4 h-4 transition-colors duration-300
                group-hover:scale-110 ${getIconColor()}
              `}
          />
        )}

        <select
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className={getSelectStyles()}
        >
          {options?.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="py-2 text-gray-700 bg-white hover:bg-n-50"
            >
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className={`
              absolute right-4 top-1/2 transform -translate-y-1/2 
              w-4 h-4 transition-all duration-300 pointer-events-none
              group-hover:scale-110 ${getIconColor()}
            `}
        />

       
        <div className="absolute inset-0 rounded-xl pointer-events-none overflow-hidden">
          <div className="absolute inset-0 border-2 border-transparent group-hover:border-white/30 transition-all duration-300"></div>
        </div>
      </div>

      
      {selectedOption && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -top-2 right-3 bg-white px-2"
        >
          <span className="text-xs text-gray-500 font-medium">Selected</span>
        </motion.div>
      )}
    </div>
  );
};

export default DropDown;

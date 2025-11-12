// src/components/Analytics.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, DollarSign, Package } from 'lucide-react';

const Analytics = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
    >
      <h2 className="text-xl font-bold text-gray-900 mb-6">Analytics Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Today's Orders</p>
              <p className="text-2xl font-bold text-gray-900">47</p>
            </div>
            <Package className="w-8 h-8 text-blue-600" />
          </div>
          <p className="text-sm text-green-600 mt-2">+12% from yesterday</p>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Revenue</p>
              <p className="text-2xl font-bold text-gray-900">$2,847</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-600" />
          </div>
          <p className="text-sm text-green-600 mt-2">+8% from yesterday</p>
        </div>

        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">1,234</p>
            </div>
            <Users className="w-8 h-8 text-purple-600" />
          </div>
          <p className="text-sm text-green-600 mt-2">+5% from yesterday</p>
        </div>

        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Popular Item</p>
              <p className="text-2xl font-bold text-gray-900">Biryani</p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-600" />
          </div>
          <p className="text-sm text-gray-600 mt-2">42 orders today</p>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <p className="text-gray-600">Analytics charts and detailed reports will be implemented here</p>
        <p className="text-sm text-gray-500 mt-2">Integration with charts library like Recharts or Chart.js</p>
      </div>
    </motion.div>
  );
};

export default Analytics;
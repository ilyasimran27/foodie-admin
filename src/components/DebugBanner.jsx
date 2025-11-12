// src/components/DebugBanner.js
import React from 'react';
import { useAdminAuth } from '../contexts/AdminAuthContext';

const DebugBanner = () => {
  const { admin, loading } = useAdminAuth();

  return (
    <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-black p-2 text-sm text-center z-50">
      Debug: Loading: {loading ? 'Yes' : 'No'} | Admin: {admin ? 'Yes' : 'No'} | Email: {admin?.email || 'None'}
    </div>
  );
};

export default DebugBanner;
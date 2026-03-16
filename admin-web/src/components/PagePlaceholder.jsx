import React from 'react';

export default function PagePlaceholder({ title }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <p className="text-gray-500 text-sm">Welcome back to your administration dashboard.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium text-sm">
            Export Data
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 font-medium text-sm">
            Add New
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-64 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse flex items-center justify-center">
          <span className="text-gray-300 font-medium">Coming soon...</span>
        </div>
        <div className="h-64 bg-white rounded-2xl border border-gray-100 shadow-sm animate-pulse flex items-center justify-center">
          <span className="text-gray-300 font-medium">Coming soon...</span>
        </div>
      </div>
    </div>
  );
}

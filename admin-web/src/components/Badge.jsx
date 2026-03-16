import React from 'react';

export default function Badge({ children, variant = 'info' }) {
  const variants = {
    success: 'bg-green-50 text-green-700 border-green-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    danger: 'bg-red-50 text-red-700 border-red-100',
    info: 'bg-blue-50 text-blue-700 border-blue-100',
    pending: 'bg-purple-50 text-purple-700 border-purple-100',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${variants[variant]}`}>
      {children}
    </span>
  );
}

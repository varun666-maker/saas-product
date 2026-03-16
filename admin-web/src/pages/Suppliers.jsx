import React, { useState } from 'react';
import { Plus, Store, Percent, Phone, MapPin, Box, Edit2, Trash2, Power } from 'lucide-react';
import Badge from '../components/Badge';

const mockSuppliers = [
  { id: 1, name: 'Metro Hardware', address: 'Plot 42, Vashi Sector 17, Navi Mumbai', category: 'Hardware & Tools', contact: '+91 99001 12233', discount: 15, status: 'Active' },
  { id: 2, name: 'Everest Electricals', address: 'Shop 4, Bandra West, Mumbai', category: 'Electrical Supplies', contact: '+91 99001 12244', discount: 10, status: 'Active' },
  { id: 3, name: 'Royal Paints', address: 'MG Road, Thane West', category: 'Paints & Coatings', contact: '+91 99001 12255', discount: 12, status: 'Inactive' },
  { id: 4, name: 'Deepak Plumbing Mart', address: 'Pune Station Area, Pune', category: 'Plumbing & Pipes', contact: '+91 99001 12266', discount: 20, status: 'Active' },
];

export default function Suppliers() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Supplier Management</h2>
          <p className="text-gray-500 text-sm">Manage partner stores and material discounts for workers.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-all shadow-xl shadow-blue-100">
            <Plus size={18} strokeWidth={3} /> Add Supplier
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {mockSuppliers.map((supplier) => (
          <div key={supplier.id} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                <Store size={24} />
              </div>
              <Badge variant={supplier.status === 'Active' ? 'success' : 'danger'}>{supplier.status}</Badge>
            </div>
            
            <div>
              <h4 className="font-bold text-gray-900 line-clamp-1">{supplier.name}</h4>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{supplier.category}</p>
            </div>

            <div className="space-y-2 py-2 border-y border-gray-50">
              <div className="flex items-center gap-2 text-gray-500">
                <MapPin size={14} />
                <span className="text-xs truncate">{supplier.address}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Phone size={14} />
                <span className="text-xs">{supplier.contact}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full">
                <Percent size={14} />
                <span className="text-xs font-black">{supplier.discount}% Discount</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-auto">
              <button className="p-2 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all flex items-center justify-center" title="Edit">
                <Edit2 size={16} />
              </button>
              <button className="p-2 bg-gray-50 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all flex items-center justify-center" title="Bundle Package">
                <Box size={16} />
              </button>
              <button className="p-2 bg-gray-50 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center" title="Deactivate">
                <Power size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
             <Box size={28} />
          </div>
          <div>
            <h4 className="font-bold text-gray-900">Material Bundles</h4>
            <p className="text-sm text-gray-500">Create pre-defined packages for standard services (e.g. Sink Repair Kit)</p>
          </div>
        </div>
        <button className="px-6 py-3 bg-white border-2 border-gray-100 text-gray-700 font-bold rounded-2xl hover:border-blue-100 hover:bg-blue-50 transition-all flex items-center gap-2">
           View All Bundles
        </button>
      </div>
    </div>
  );
}

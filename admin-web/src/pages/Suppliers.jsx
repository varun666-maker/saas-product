import React, { useState, useEffect } from 'react';
import { Plus, Store, Percent, Phone, MapPin, Box, Edit2, Trash2, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge';
import AddSupplierModal from '../components/modals/AddSupplierModal';
import api from '../services/api';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchSuppliers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/suppliers');
      if (response.success) {
        setSuppliers(response.suppliers);
      } else {
        toast.error('Failed to load suppliers');
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      toast.error('Error connecting to the server');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleToggleStatus = (id) => {
    // Status toggle is simulated in local UI state for visual feedback
    setSuppliers(prev => prev.map(s => {
      if (s.id === id) {
        const newStatus = s.status === 'Active' ? 'Inactive' : 'Active';
        toast.success(`Supplier status updated`);
        return { ...s, status: newStatus };
      }
      return s;
    }));
  };

  const handleAddSupplier = async (newSupplier) => {
    try {
      const payload = {
        name: newSupplier.name,
        category: newSupplier.category,
        distance: newSupplier.address, // Mapping address to distance field in DB
        discount: `${newSupplier.discount}% OFF`, // Format discount as string
      };
      
      const response = await api.post('/admin/suppliers', payload);
      if (response.success) {
        toast.success('Supplier registered successfully');
        fetchSuppliers();
      } else {
        toast.error('Failed to add supplier');
      }
    } catch (error) {
      console.error('Error adding supplier:', error);
      toast.error('Error adding supplier');
    }
  };

  // Helper to extract numeric discount value
  const getDiscountValue = (discountStr) => {
    if (!discountStr) return '0';
    return discountStr.replace(/[^0-9]/g, '');
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Supplier Management</h2>
          <p className="text-gray-500 text-sm">Manage partner stores and material discounts for workers.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center w-full md:w-auto justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:scale-95 font-bold transition-all shadow-xl shadow-blue-100">
            <Plus size={18} strokeWidth={3} /> Add Supplier
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <span className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {suppliers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-400 font-medium bg-white rounded-3xl border border-gray-100 shadow-sm">
              No suppliers found. Click "Add Supplier" to register one.
            </div>
          ) : suppliers.map((supplier) => (
            <div key={supplier.id} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <Store size={24} />
                </div>
                <Badge variant={supplier.status === 'Inactive' ? 'danger' : 'success'}>
                  {supplier.status === 'Inactive' ? 'Inactive' : 'Active'}
                </Badge>
              </div>
              
              <div>
                <h4 className="font-bold text-gray-900 line-clamp-1">{supplier.name}</h4>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{supplier.category}</p>
              </div>

              <div className="space-y-2 py-2 border-y border-gray-50">
                <div className="flex items-center gap-2 text-gray-500">
                  <MapPin size={14} className="flex-shrink-0" />
                  <span className="text-xs truncate">{supplier.distance}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <Phone size={14} className="flex-shrink-0" />
                  <span className="text-xs">+91 99001 12233</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-3 py-1 rounded-full">
                  <Percent size={14} />
                  <span className="text-xs font-black">{getDiscountValue(supplier.discount)}% Discount</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-auto">
                <button 
                  onClick={() => toast('Edit panel opened', { icon: '✏️' })}
                  className="p-2 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-50 active:scale-95 rounded-xl transition-all flex items-center justify-center" title="Edit">
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => toast('Package builder launched', { icon: '📦' })}
                  className="p-2 bg-gray-50 text-gray-400 hover:text-orange-600 hover:bg-orange-50 active:scale-95 rounded-xl transition-all flex items-center justify-center" title="Bundle Package">
                  <Box size={16} />
                </button>
                <button 
                  onClick={() => handleToggleStatus(supplier.id)}
                  className={`p-2 bg-gray-50 text-gray-400 active:scale-95 rounded-xl transition-all flex items-center justify-center ${supplier.status === 'Inactive' ? 'hover:text-green-600 hover:bg-green-50' : 'hover:text-red-600 hover:bg-red-50'}`} 
                  title={supplier.status === 'Inactive' ? 'Activate' : 'Deactivate'}>
                  <Power size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white p-8 rounded-3xl border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
             <Box size={28} />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-gray-900">Material Bundles</h4>
            <p className="text-sm text-gray-500">Create pre-defined packages for standard services (e.g. Sink Repair Kit)</p>
          </div>
        </div>
        <button 
          onClick={() => toast('Bundles overview coming soon')}
          className="w-full md:w-auto px-6 py-3 bg-white border-2 border-gray-100 text-gray-700 font-bold rounded-2xl hover:border-blue-100 hover:bg-blue-50 active:scale-95 transition-all flex items-center justify-center gap-2">
           View All Bundles
        </button>
      </div>

      <AddSupplierModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddSupplier} 
      />
    </div>
  );
}

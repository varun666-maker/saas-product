import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Plumbing', 'Electrical', 'Appliance Repair', 'Carpentry', 'Painting', 'Cleaning', 'AC Repair', 'Pest Control'
];

export default function CreateOfflineJobModal({ isOpen, onClose, onCreate }) {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [customer, setCustomer] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!customer.trim()) {
      toast.error('Please enter a customer name');
      return;
    }
    if (!price || isNaN(price) || parseFloat(price) <= 0) {
      toast.error('Please enter a valid price amount');
      return;
    }
    if (!location.trim()) {
      toast.error('Please enter a location/address');
      return;
    }

    onCreate({
      category,
      customer: customer.trim(),
      worker: '--',
      status: 'OPEN',
      price: `₹${parseFloat(price).toLocaleString('en-IN')}`,
      location: location.trim(),
      urgency
    });

    // Reset Form
    setCategory(CATEGORIES[0]);
    setCustomer('');
    setPrice('');
    setLocation('');
    setUrgency(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Create Offline Job</h3>
            <p className="text-sm text-gray-500">Post a new offline service request on behalf of a customer.</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Service Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full px-4 py-2.5 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-semibold text-gray-700"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Customer Name</label>
            <input
              type="text"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="e.g. Alice Smith"
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Price (₹)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 500"
                min="1"
                className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Urgency Level</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUrgency(true)}
                  className={`flex-1 py-2 px-3 border rounded-xl text-xs font-bold transition-all ${
                    urgency
                      ? 'bg-red-50 border-red-200 text-red-600'
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Urgent
                </button>
                <button
                  type="button"
                  onClick={() => setUrgency(false)}
                  className={`flex-1 py-2 px-3 border rounded-xl text-xs font-bold transition-all ${
                    !urgency
                      ? 'bg-blue-50 border-blue-200 text-blue-600'
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  Normal
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Address / Location</label>
            <textarea
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Flat 302, Sea Breeze Apts, Bandra West, Mumbai"
              rows={2}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium resize-none"
            />
          </div>

          <div className="pt-4 flex gap-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-gray-50 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 transition-all text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 text-sm flex items-center justify-center gap-2"
            >
              <Check size={18} strokeWidth={3} /> Post Job
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

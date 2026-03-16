import React, { useState } from 'react';
import { Search, Filter, Plus } from 'lucide-react';
import WorkerTable from '../components/tables/WorkerTable';
import WorkerKYCReviewModal from '../components/modals/WorkerKYCReviewModal';

export default function Workers() {
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);

  const handleKycClick = (worker) => {
    setSelectedWorker(worker);
    setIsKycModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Worker Management</h2>
          <p className="text-gray-500 text-sm">Manage, verify, and monitor all service providers on the platform.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all">
            <Filter size={18} /> Filter
          </button>
          <button className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-all shadow-xl shadow-blue-100">
            <Plus size={18} strokeWidth={3} /> Add Worker
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-blue-100 rounded-xl bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            placeholder="Search by worker name, phone, or category..."
          />
        </div>
        <div className="flex gap-2 text-xs font-bold text-gray-400">
          <button className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-blue-600 border-blue-100 bg-blue-50">All</button>
          <button className="px-3 py-1 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Active</button>
          <button className="px-3 py-1 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Pending</button>
          <button className="px-3 py-1 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Suspended</button>
        </div>
      </div>

      <WorkerTable onKycClick={handleKycClick} />

      <WorkerKYCReviewModal 
        isOpen={isKycModalOpen} 
        onClose={() => setIsKycModalOpen(false)} 
        worker={selectedWorker} 
      />
    </div>
  );
}

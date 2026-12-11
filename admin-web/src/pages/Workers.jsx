import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import WorkerTable from '../components/tables/WorkerTable';
import WorkerKYCReviewModal from '../components/modals/WorkerKYCReviewModal';
import AddWorkerModal from '../components/modals/AddWorkerModal';
import api from '../services/api';

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [filterTab, setFilterTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchWorkers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/workers');
      if (response.success) {
        setWorkers(response.workers);
      } else {
        toast.error('Failed to load workers');
      }
    } catch (error) {
      console.error('Error fetching workers:', error);
      toast.error(error.response?.data?.message || 'Failed to load workers from the backend');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const handleKycClick = (worker) => {
    setSelectedWorker(worker);
    setIsKycModalOpen(true);
  };

  const handleUpdateWorker = async (id, newStatus) => {
    try {
      const response = await api.post(`/admin/workers/${id}/status`, { status: newStatus });
      if (response.success) {
        toast.success(`Worker status updated to ${newStatus}`);
        fetchWorkers();
      } else {
        toast.error('Failed to update worker status');
      }
    } catch (error) {
      console.error('Error updating worker status:', error);
      toast.error(error.response?.data?.message || 'Error updating worker status');
    }
  };

  const handleAddWorker = async (newWorker) => {
    try {
      const response = await api.post('/admin/workers', newWorker);
      if (response.success) {
        toast.success('Worker registered successfully');
        fetchWorkers();
      } else {
        toast.error(response.message || 'Failed to add worker');
      }
    } catch (error) {
      console.error('Error adding worker:', error);
      toast.error(error.response?.data?.message || 'Error adding worker');
    }
  };

  const handleKycReview = async (action) => {
    if (!selectedWorker || !selectedWorker.kycDoc) return;
    try {
      const response = await api.post(`/admin/kyc/${selectedWorker.kycDoc.id}/review`, { action });
      if (response.success) {
        toast.success(`KYC ${action === 'APPROVE' ? 'Approved' : 'Rejected'} successfully`);
        setIsKycModalOpen(false);
        fetchWorkers();
      } else {
        toast.error('Failed to update KYC status');
      }
    } catch (error) {
      console.error('Error reviewing KYC:', error);
      toast.error(error.response?.data?.message || 'Error submitting KYC review');
    }
  };

  const filteredWorkers = workers.filter(w => {
    const statusVal = w.status?.toUpperCase() || '';
    const matchesTab = filterTab === 'All' || 
                       (filterTab === 'Active' && statusVal === 'ACTIVE') ||
                       (filterTab === 'Pending' && statusVal === 'PENDING') ||
                       (filterTab === 'Suspended' && statusVal === 'SUSPENDED');
                       
    const matchesSearch = w.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          w.phone?.includes(searchQuery) ||
                          w.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Worker Management</h2>
          <p className="text-gray-500 text-sm">Manage, verify, and monitor all service providers on the platform.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => toast('Filter panel coming soon', { icon: '⚙️' })}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 active:scale-95 font-semibold transition-all">
            <Filter size={18} /> Filter
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:scale-95 font-bold transition-all shadow-xl shadow-blue-100">
            <Plus size={18} strokeWidth={3} /> Add Worker
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col lg:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-blue-100 rounded-xl bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            placeholder="Search by worker name, phone, or category..."
          />
        </div>
        <div className="flex gap-2 w-full lg:w-auto overflow-x-auto text-xs font-bold text-gray-400 pb-2 lg:pb-0 hide-scrollbar">
          {['All', 'Active', 'Pending', 'Suspended'].map(tab => (
            <button 
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`px-3 py-1.5 whitespace-nowrap border rounded-lg transition-all active:scale-95 ${filterTab === tab ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <span className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></span>
        </div>
      ) : (
        <WorkerTable 
          workers={filteredWorkers}
          onKycClick={handleKycClick} 
          onUpdateWorker={handleUpdateWorker}
        />
      )}

      <WorkerKYCReviewModal 
        isOpen={isKycModalOpen} 
        onClose={() => setIsKycModalOpen(false)} 
        worker={selectedWorker} 
        onApprove={() => handleKycReview('APPROVE')}
        onReject={() => handleKycReview('REJECT')}
      />

      <AddWorkerModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddWorker} 
      />
    </div>
  );
}

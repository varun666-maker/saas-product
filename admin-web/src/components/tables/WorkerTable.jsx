import React, { useState } from 'react';
import { 
  MoreVertical, 
  CheckCircle, 
  Slash, 
  Edit, 
  Maximize, 
  User, 
  FileText, 
  Send 
} from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../Badge';

export default function WorkerTable({ workers = [], onKycClick, onUpdateWorker }) {
  const [dropdownId, setDropdownId] = useState(null);

  const getStatusVariant = (status) => {
    if (!status) return 'info';
    switch (status.toUpperCase()) {
      case 'ACTIVE': return 'success';
      case 'PENDING': return 'pending';
      case 'SUSPENDED': return 'danger';
      default: return 'info';
    }
  };

  const handleAction = (workerId, actionFn) => {
    actionFn();
    setDropdownId(null);
  };

  const formatStatus = (status) => {
    if (!status) return '';
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto min-h-[400px]">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Worker</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Exp. (Yrs)</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Rating</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Jobs</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {workers.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-12 text-gray-400 font-medium">No workers found matching your criteria.</td>
              </tr>
            ) : workers.map((worker) => (
              <tr key={worker.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {worker.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{worker.name}</p>
                      <p className="text-xs text-gray-500">{worker.phone}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-700 font-medium">{worker.category}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-600">{worker.experience} yrs</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-gray-900">{worker.rating || 'N/A'}</span>
                    <span className="text-amber-400">★</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-gray-600 font-medium">{worker.completedJobs}</span>
                </td>
                <td className="px-6 py-4">
                  <Badge variant={getStatusVariant(worker.status)}>{formatStatus(worker.status)}</Badge>
                </td>
                <td className="px-6 py-4 relative">
                  <div className="flex items-center gap-2">
                    {worker.status?.toUpperCase() === 'PENDING' && (
                      <button 
                        onClick={() => onKycClick(worker)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all active:scale-95"
                        title="Review KYC"
                      >
                        <FileText size={18} />
                      </button>
                    )}
                    <button 
                      className={`p-2 rounded-lg transition-all active:scale-95 ${dropdownId === worker.id ? 'bg-gray-100 text-gray-800' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                      onClick={() => setDropdownId(dropdownId === worker.id ? null : worker.id)}
                    >
                      <MoreVertical size={18} />
                    </button>
                    
                    {dropdownId === worker.id && (
                      <div className="absolute right-6 top-12 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-2">
                        {worker.status?.toUpperCase() !== 'ACTIVE' && (
                          <button 
                            onClick={() => handleAction(worker.id, () => onUpdateWorker(worker.id, 'Active'))}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2 text-gray-700 transition-colors">
                            <CheckCircle size={14} className="text-green-500" /> Approve Worker
                          </button>
                        )}
                        {worker.status?.toUpperCase() !== 'SUSPENDED' && (
                          <button 
                            onClick={() => handleAction(worker.id, () => onUpdateWorker(worker.id, 'Suspended'))}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2 text-gray-700 transition-colors">
                            <Slash size={14} className="text-red-500" /> Suspend Worker
                          </button>
                        )}
                        <button 
                          onClick={() => handleAction(worker.id, () => toast('Category Editor coming soon', { icon: '✏️' }))}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2 text-gray-700 transition-colors">
                          <Edit size={14} className="text-blue-500" /> Edit Category
                        </button>
                        <button 
                          onClick={() => handleAction(worker.id, () => toast('Service Radius Map coming soon', { icon: '🗺️' }))}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2 text-gray-700 transition-colors">
                          <Maximize size={14} className="text-purple-500" /> Service Radius
                        </button>
                        <div className="border-t border-gray-100 my-1"></div>
                        <button 
                          onClick={() => handleAction(worker.id, () => toast('Detailed Profile coming soon'))}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2 text-gray-700 transition-colors">
                          <User size={14} /> View Profile
                        </button>
                        <button 
                          onClick={() => handleAction(worker.id, () => toast.success('Dispatching Job Panel...'))}
                          className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2 text-gray-700 transition-colors">
                          <Send size={14} /> Assign Job
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="p-6 border-t border-gray-100 flex items-center justify-between">
        <p className="text-sm text-gray-500 font-medium">Showing {workers.length} of {workers.length} workers</p>
        <div className="flex gap-2">
          <button 
            onClick={() => toast('No more pages', { icon: '⏪' })}
            className="px-3 py-1 border border-gray-200 rounded-lg text-sm text-gray-400 hover:bg-gray-50 active:scale-95 transition-all">Previous</button>
          <button className="px-3 py-1 border border-blue-200 rounded-lg text-sm text-blue-600 bg-blue-50 font-bold active:scale-95 transition-all">1</button>
          <button 
            onClick={() => toast('No more pages', { icon: '⏩' })}
            className="px-3 py-1 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 active:scale-95 transition-all">Next</button>
        </div>
      </div>
    </div>
  );
}

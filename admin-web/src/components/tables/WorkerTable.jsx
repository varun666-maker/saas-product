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
import Badge from '../Badge';

const mockWorkers = [
  { id: 1, name: 'Rajesh Kumar', phone: '+91 98765 43210', category: 'Plumbing', experience: 8, rating: 4.8, completedJobs: 342, status: 'Active' },
  { id: 2, name: 'Suresh Sharma', phone: '+91 98765 43211', category: 'Electrical', experience: 5, rating: 4.6, completedJobs: 218, status: 'Active' },
  { id: 3, name: 'Mike Ross', phone: '+91 98765 43222', category: 'Cleaning', experience: 2, rating: 0, completedJobs: 0, status: 'Pending' },
  { id: 4, name: 'John Doe', phone: '+91 98765 43333', category: 'AC Repair', experience: 10, rating: 3.2, completedJobs: 45, status: 'Suspended' },
  { id: 5, name: 'Anil Verma', phone: '+91 98765 43212', category: 'Painting', experience: 12, rating: 4.9, completedJobs: 512, status: 'Active' },
];

export default function WorkerTable({ onKycClick }) {
  const [dropdownId, setDropdownId] = useState(null);

  const getStatusVariant = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Pending': return 'pending';
      case 'Suspended': return 'danger';
      default: return 'info';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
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
            {mockWorkers.map((worker) => (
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
                  <Badge variant={getStatusVariant(worker.status)}>{worker.status}</Badge>
                </td>
                <td className="px-6 py-4 relative">
                  <div className="flex items-center gap-2">
                    {worker.status === 'Pending' && (
                      <button 
                        onClick={() => onKycClick(worker)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Review KYC"
                      >
                        <FileText size={18} />
                      </button>
                    )}
                    <button 
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                      onClick={() => setDropdownId(dropdownId === worker.id ? null : worker.id)}
                    >
                      <MoreVertical size={18} />
                    </button>
                    
                    {dropdownId === worker.id && (
                      <div className="absolute right-6 top-12 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-2">
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <CheckCircle size={14} className="text-green-500" /> Approve Worker
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <Slash size={14} className="text-red-500" /> Suspend Worker
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <Edit size={14} className="text-blue-500" /> Edit Category
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <Maximize size={14} className="text-purple-500" /> Service Radius
                        </button>
                        <div className="border-t border-gray-100 my-1"></div>
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
                          <User size={14} /> View Profile
                        </button>
                        <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-700">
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
        <p className="text-sm text-gray-500 font-medium">Showing 5 of 1,284 workers</p>
        <div className="flex gap-2">
          <button className="px-3 py-1 border border-gray-200 rounded-lg text-sm text-gray-400 cursor-not-allowed">Previous</button>
          <button className="px-3 py-1 border border-gray-200 rounded-lg text-sm text-blue-600 bg-blue-50 font-bold">1</button>
          <button className="px-3 py-1 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">2</button>
          <button className="px-3 py-1 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Next</button>
        </div>
      </div>
    </div>
  );
}

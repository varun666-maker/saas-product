import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  UserPlus, 
  XCircle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  MoreHorizontal 
} from 'lucide-react';
import Badge from '../components/Badge';
import JobDetailsModal from '../components/modals/JobDetailsModal';

const mockJobs = [
  { id: 'JOB-4521', category: 'Plumbing', customer: 'Alice Smith', worker: 'Rajesh Kumar', status: 'COMPLETED', price: '₹450', location: 'Navi Mumbai' },
  { id: 'JOB-4522', category: 'Electrical', customer: 'Bob Johnson', worker: 'Suresh Sharma', status: 'WORK_STARTED', price: '₹600', location: 'Bandra, Mumbai' },
  { id: 'JOB-4523', category: 'AC Repair', customer: 'Rahul Gupta', worker: 'Anil Verma', status: 'ON_THE_WAY', price: '₹1,200', location: 'Andheri, Mumbai' },
  { id: 'JOB-4524', category: 'Cleaning', customer: 'Priya Sharma', worker: '--', status: 'OPEN', price: '₹800', location: 'Pune' },
  { id: 'JOB-4525', category: 'Painting', customer: 'Alice Smith', worker: 'Vikram Singh', status: 'ACCEPTED', price: '₹2,500', location: 'Navi Mumbai' },
];

export default function Jobs() {
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const handleViewDetails = (job) => {
    setSelectedJob(job);
    setIsDetailsOpen(true);
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'OPEN': return 'pending';
      case 'ACCEPTED': return 'info';
      case 'ON_THE_WAY': return 'info';
      case 'WORK_STARTED': return 'warning';
      case 'COMPLETED': return 'success';
      case 'CLOSED': return 'danger';
      default: return 'info';
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Job Operations Panel</h2>
          <p className="text-gray-500 text-sm">Monitor live service requests and manage work flow.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-all shadow-xl shadow-blue-100">
             Create Offline Job
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
             <Clock size={20} />
           </div>
           <div>
             <p className="text-xs text-gray-500 font-bold uppercase">Open Requests</p>
             <h4 className="text-lg font-bold">24</h4>
           </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
             <MapPin size={20} />
           </div>
           <div>
             <p className="text-xs text-gray-500 font-bold uppercase">Active Ongoing</p>
             <h4 className="text-lg font-bold">112</h4>
           </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
             <CheckCircle2 size={20} />
           </div>
           <div>
             <p className="text-xs text-gray-500 font-bold uppercase">Success Today</p>
             <h4 className="text-lg font-bold">98</h4>
           </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
             <XCircle size={20} />
           </div>
           <div>
             <p className="text-xs text-gray-500 font-bold uppercase">Cancelled</p>
             <h4 className="text-lg font-bold">04</h4>
           </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-100 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="Search by Job ID, Customer or Worker..."
          />
        </div>
        <select className="px-4 py-2 border border-gray-100 bg-gray-50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500">
          <option>All Status</option>
          <option>Open</option>
          <option>Accepted</option>
          <option>Ongoing</option>
          <option>Completed</option>
        </select>
        <button className="p-2 border border-gray-100 bg-gray-50 rounded-xl hover:bg-gray-100">
          <Filter size={18} className="text-gray-500" />
        </button>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Job ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Entity Info</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mockJobs.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-bold text-blue-600">{job.id}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{job.category}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] bg-gray-100 px-1 rounded font-bold text-gray-500">C</span>
                        <p className="text-xs font-bold text-gray-800">{job.customer}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] bg-blue-100 px-1 rounded font-bold text-blue-600">W</span>
                        <p className="text-xs font-medium text-gray-600 truncate max-w-[120px] italic">
                          {job.worker === '--' ? 'Unassigned' : job.worker}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-black text-gray-900">{job.price}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => handleViewDetails(job)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[11px] font-bold rounded-lg hover:bg-blue-100 transition-all flex items-center gap-1"
                      >
                        <Eye size={12} /> View
                      </button>
                      {job.status === 'OPEN' && (
                        <button className="px-3 py-1.5 bg-green-50 text-green-600 text-[11px] font-bold rounded-lg hover:bg-green-100 transition-all flex items-center gap-1">
                          <UserPlus size={12} /> Assign
                        </button>
                      )}
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg">
                        <MoreHorizontal size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <JobDetailsModal 
        job={selectedJob}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </div>
  );
}

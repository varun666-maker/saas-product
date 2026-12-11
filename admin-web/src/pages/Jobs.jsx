import React, { useState, useEffect } from 'react';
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
import toast from 'react-hot-toast';
import Badge from '../components/Badge';
import JobDetailsModal from '../components/modals/JobDetailsModal';
import AssignWorkerModal from '../components/modals/AssignWorkerModal';
import CreateOfflineJobModal from '../components/modals/CreateOfflineJobModal';
import api from '../services/api';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isCreateOfflineOpen, setIsCreateOfflineOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/jobs');
      if (response.success) {
        const mapped = response.jobs.map(job => ({
          id: job.id,
          category: job.categoryName,
          customer: job.customer?.name || 'Anonymous Customer',
          worker: job.worker?.name || '--',
          status: job.status,
          price: job.price ? `₹${job.price}` : 'Negotiating',
          location: job.address,
          urgency: job.urgency,
          rawJob: job
        }));
        setJobs(mapped);
      } else {
        toast.error('Failed to fetch jobs');
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error(error.response?.data?.message || 'Error loading jobs from the backend');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleViewDetails = (job) => {
    setSelectedJob(job);
    setIsDetailsOpen(true);
  };

  const handleAssignClick = (job) => {
    setSelectedJob(job);
    setIsAssignOpen(true);
  };

  const handleAssignWorker = async (jobId, workerId, workerName) => {
    try {
      const response = await api.post(`/admin/jobs/${jobId}/assign`, { workerId });
      if (response.success) {
        toast.success(`Assigned ${workerName} to Job ${jobId}`);
        fetchJobs();
      } else {
        toast.error('Failed to assign worker');
      }
    } catch (error) {
      console.error('Error assigning worker:', error);
      toast.error(error.response?.data?.message || 'Error assigning worker to job');
    }
  };

  const handleCreateOfflineJob = async (newJob) => {
    try {
      const rawPrice = newJob.price ? parseFloat(newJob.price.replace(/[^\d.]/g, '')) : null;
      const payload = {
        categoryName: newJob.category,
        customerName: newJob.customer,
        price: rawPrice,
        address: newJob.location,
        urgency: newJob.urgency,
        description: `Offline request for ${newJob.category}`
      };

      const response = await api.post('/jobs', payload);
      if (response.success) {
        toast.success('Offline job posted successfully!');
        fetchJobs();
      } else {
        toast.error('Failed to create offline job');
      }
    } catch (error) {
      console.error('Error creating offline job:', error);
      toast.error(error.response?.data?.message || 'Error creating offline job');
    }
  };

  const getStatusVariant = (status) => {
    switch (status?.toUpperCase()) {
      case 'OPEN': return 'pending';
      case 'ACCEPTED': return 'info';
      case 'ON_THE_WAY': return 'info';
      case 'WORK_STARTED': return 'warning';
      case 'COMPLETED': return 'success';
      case 'CLOSED': return 'success';
      default: return 'info';
    }
  };

  const filteredJobs = jobs.filter(j => {
    const s = j.status?.toLowerCase() || '';
    const matchesTab = filterStatus === 'All' || s.includes(filterStatus.toLowerCase());
    const query = searchQuery.toLowerCase();
    const matchesSearch = j.id.toLowerCase().includes(query) ||
                          j.customer.toLowerCase().includes(query) ||
                          j.worker.toLowerCase().includes(query) ||
                          j.category.toLowerCase().includes(query);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Job Operations Panel</h2>
          <p className="text-gray-500 text-sm">Monitor live service requests and manage work flow.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsCreateOfflineOpen(true)}
            className="flex w-full md:w-auto items-center justify-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:scale-95 font-bold transition-all shadow-xl shadow-blue-100">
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
             <h4 className="text-lg font-bold">{jobs.filter(j => j.status === 'OPEN').length}</h4>
           </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
             <MapPin size={20} />
           </div>
           <div>
             <p className="text-xs text-gray-500 font-bold uppercase">Active Ongoing</p>
             <h4 className="text-lg font-bold">{jobs.filter(j => ['ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED'].includes(j.status)).length}</h4>
           </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
             <CheckCircle2 size={20} />
           </div>
           <div>
             <p className="text-xs text-gray-500 font-bold uppercase">Success Today</p>
             <h4 className="text-lg font-bold">{jobs.filter(j => j.status === 'COMPLETED').length}</h4>
           </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase">Closed & Paid</p>
              <h4 className="text-lg font-bold">{jobs.filter(j => j.status === 'CLOSED').length}</h4>
            </div>
         </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-blue-100 rounded-xl bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            placeholder="Search by Job ID, Customer or Worker..."
          />
        </div>
        <select 
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full md:w-auto px-4 py-2 border border-blue-100 bg-blue-50/30 rounded-xl text-sm font-semibold text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none">
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Accepted">Accepted</option>
          <option value="Ongoing">Ongoing (En Route/Started)</option>
          <option value="Completed">Completed</option>
        </select>
        <button 
          onClick={() => toast('No advanced filters specified', { icon: '⚙️' })}
          className="w-full md:w-auto p-2 border border-gray-200 text-gray-700 font-medium bg-white rounded-xl hover:bg-gray-50 active:scale-95 transition-all flex items-center justify-center gap-2">
          <Filter size={18} /> <span className="md:hidden">Filter</span>
        </button>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <span className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></span>
          </div>
        ) : (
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
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-12 text-gray-400 font-medium">No jobs found matching your criteria.</td>
                  </tr>
                ) : filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-bold text-blue-600">{job.id}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{job.category}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 min-w-[150px]">
                          <span className="text-[10px] bg-gray-100 px-1 rounded font-bold text-gray-500">C</span>
                          <p className="text-xs font-bold text-gray-800 truncate">{job.customer}</p>
                        </div>
                        <div className="flex items-center gap-1.5 min-w-[150px]">
                          <span className="text-[10px] bg-blue-100 px-1 rounded font-bold text-blue-600">W</span>
                          <p className="text-xs font-medium text-gray-600 truncate italic">
                            {job.worker === '--' ? 'Unassigned' : job.worker}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={getStatusVariant(job.status)}>{job.status}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-black text-gray-900">{job.price || 'Negotiating'}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 sm:gap-2">
                        <button 
                          onClick={() => handleViewDetails(job)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[11px] font-bold rounded-lg hover:bg-blue-100 active:scale-95 transition-all flex items-center gap-1"
                        >
                          <Eye size={12} /> View
                        </button>
                        {job.status === 'OPEN' && (
                          <button 
                            onClick={() => handleAssignClick(job)}
                            className="px-3 py-1.5 bg-green-50 text-green-600 text-[11px] font-bold rounded-lg hover:bg-green-100 active:scale-95 transition-all flex items-center gap-1">
                            <UserPlus size={12} /> Assign
                          </button>
                        )}
                        <button 
                          onClick={() => toast('No additional operations', { icon: '🛠️' })}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 active:bg-gray-200 active:scale-95 rounded-lg transition-all">
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <JobDetailsModal 
        job={selectedJob}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />

      <AssignWorkerModal 
        isOpen={isAssignOpen} 
        onClose={() => setIsAssignOpen(false)} 
        job={selectedJob} 
        onAssign={handleAssignWorker} 
      />

      <CreateOfflineJobModal 
        isOpen={isCreateOfflineOpen} 
        onClose={() => setIsCreateOfflineOpen(false)} 
        onCreate={handleCreateOfflineJob} 
      />
    </div>
  );
}

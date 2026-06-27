import React, { useState, useEffect } from 'react';
import { 
  AlertOctagon, 
  MessageSquare, 
  RefreshCcw, 
  ShieldAlert, 
  CheckCircle2, 
  UserX,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge';
import DisputeActionModal from '../components/modals/DisputeActionModal';
import api from '../services/api';

export default function Disputes() {
  const [disputes, setDisputes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const fetchDisputes = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/disputes');
      if (response.success) {
        // Map the backend structure to what the UI expects
        const mapped = response.disputes.map(d => ({
          id: d.id,
          jobId: d.jobId,
          customer: d.job?.customer?.name || 'Anonymous Customer',
          worker: d.job?.worker?.name || 'Unassigned Worker',
          type: d.reason,
          status: d.status === 'PENDING' ? 'Open' : d.status === 'RESOLVED' ? 'Resolved' : d.status,
          priority: d.job?.urgency ? 'Critical' : 'Medium',
          adminNotes: d.adminNotes || '',
        }));
        setDisputes(mapped);
      } else {
        toast.error('Failed to load disputes');
      }
    } catch (error) {
      console.error('Error fetching disputes:', error);
      toast.error('Error fetching disputes from backend');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, []);

  const handleTakeActionClick = (dispute) => {
    setSelectedDispute(dispute);
    setIsActionModalOpen(true);
  };

  const handleUpdateDispute = async (id, updates) => {
    try {
      const response = await api.post(`/admin/disputes/${id}/resolve`, {
        status: updates.status.toUpperCase(),
        adminNotes: updates.adminNotes
      });
      
      if (response.success) {
        toast.success(`Dispute status updated`);
        fetchDisputes();
      } else {
        toast.error('Failed to resolve dispute');
      }
    } catch (error) {
      console.error('Error resolving dispute:', error);
      toast.error('Error resolving dispute');
    }
  };

  const pendingCount = disputes.filter(d => d.status !== 'Resolved').length;

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Disputes & Complaints</h2>
          <p className="text-gray-500 text-sm">Resolve conflicts between customers and service providers.</p>
        </div>
        <div className={`${pendingCount > 0 ? 'bg-red-50 border-red-100 text-red-800' : 'bg-green-50 border-green-100 text-green-800'} px-4 py-2 rounded-xl flex items-center gap-3 border`}>
          {pendingCount > 0 ? (
            <AlertOctagon className="text-red-600 animate-pulse" size={20} />
          ) : (
            <CheckCircle2 className="text-green-600" size={20} />
          )}
          <span className="text-sm font-bold">{pendingCount} Unresolved Complaints</span>
        </div>
      </div>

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
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Complaint ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Issue Reason</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Involved Parties</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {disputes.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400 font-medium">No disputes logged.</td>
                  </tr>
                ) : disputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className={`text-xs font-bold truncate max-w-[120px] ${dispute.status === 'Resolved' ? 'text-gray-600' : 'text-red-600'}`}>{dispute.id}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase truncate max-w-[120px]">{dispute.jobId}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-700">{dispute.type}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                         <span className="text-blue-600">{dispute.customer}</span>
                         <ArrowRight size={12} className="text-gray-300" />
                         <span className="text-indigo-600">{dispute.worker}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md
                        ${dispute.priority === 'Critical' ? 'bg-red-600 text-white' : 
                          dispute.priority === 'High' ? 'bg-red-100 text-red-700' : 
                          dispute.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}
                      `}>
                        {dispute.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={dispute.status === 'Resolved' ? 'success' : dispute.status === 'In Review' ? 'warning' : 'danger'}>
                        {dispute.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {dispute.status !== 'Resolved' ? (
                        <button 
                          onClick={() => handleTakeActionClick(dispute)}
                          className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-50">
                          Take Action
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-gray-400">Archived</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4">
           <h4 className="font-bold text-gray-800 flex items-center gap-2">
             <RefreshCcw size={18} className="text-blue-600" /> Resolution Tools
           </h4>
           <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => toast.success('Select a dispute to Take Action first')}
                className="p-3 bg-gray-50 hover:bg-blue-50 text-blue-600 rounded-xl border border-transparent hover:border-blue-100 active:scale-95 transition-all flex flex-col items-center gap-2">
                 <RefreshCcw size={20} />
                 <span className="text-xs font-bold">Issue Refund</span>
              </button>
              <button 
                onClick={() => toast.success('Select a dispute to Take Action first')}
                className="p-3 bg-gray-50 hover:bg-orange-50 text-orange-600 rounded-xl border border-transparent hover:border-orange-100 active:scale-95 transition-all flex flex-col items-center gap-2">
                 <UserX size={20} />
                 <span className="text-xs font-bold">Block Worker</span>
              </button>
           </div>
         </div>
         <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4">
           <h4 className="font-bold text-gray-800 flex items-center gap-2">
             <MessageSquare size={18} className="text-green-600" /> Support Stats
           </h4>
           <div className="flex items-center gap-6">
              <div className="flex-1 text-center">
                <p className="text-xs text-gray-400 font-bold uppercase mb-1">Avg Resolution</p>
                <p className="text-xl font-black text-gray-900">4.5 hrs</p>
              </div>
              <div className="w-px h-10 bg-gray-100"></div>
              <div className="flex-1 text-center">
                <p className="text-xs text-gray-400 font-bold uppercase mb-1">Satisfaction</p>
                <p className="text-xl font-black text-gray-900">92%</p>
              </div>
           </div>
         </div>
      </div>

      <DisputeActionModal 
        isOpen={isActionModalOpen} 
        onClose={() => setIsActionModalOpen(false)} 
        dispute={selectedDispute} 
        onAction={handleUpdateDispute} 
      />
    </div>
  );
}

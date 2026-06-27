import React, { useState } from 'react';
import { Star, ThumbsUp, Trash2, AlertTriangle, Gift, ExternalLink, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge';

const initialFeedback = [
  { id: 1, worker: 'Rajesh Kumar', rating: 5, text: 'Great service! Rajesh was very professional and fixed the leak quickly.', media: true, jobId: 'JOB-4521', status: 'Verified' },
  { id: 2, worker: 'Suresh Sharma', rating: 4, text: 'Done well but arrived 10 mins late.', media: false, jobId: 'JOB-4522', status: 'Verified' },
  { id: 3, worker: 'John Doe', rating: 1, text: 'Very poor quality work. The AC again stopped working after 1 hour.', media: true, jobId: 'JOB-4501', status: 'Pending Review' },
  { id: 4, worker: 'Anil Verma', rating: 5, text: 'Amazing experience. Highly recommend.', media: false, jobId: 'JOB-4524', status: 'Awarded' },
];

export default function Feedback() {
  const [feedbackList, setFeedbackList] = useState(initialFeedback);

  const handleRemove = (id) => {
    setFeedbackList(prev => prev.filter(f => f.id !== id));
    toast.error('Feedback entry removed from public view');
  };

  const handleAction = (id, newStatus, message) => {
    setFeedbackList(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
    toast.success(message);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Ratings & User Feedback</h2>
        <p className="text-gray-500 text-sm">Review quality of service and moderate feedback entries.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Worker & Job</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Rating</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Feedback Text</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Media</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {feedbackList.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-gray-400 font-medium">No feedback entries available.</td>
                </tr>
              ) : feedbackList.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-900">{entry.worker}</p>
                    <p className="text-[10px] text-blue-500 font-bold">{entry.jobId}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-black text-gray-800">{entry.rating}</span>
                      <Star size={14} fill={entry.rating >= 4 ? '#EAB308' : 'none'} color={entry.rating >= 4 ? '#EAB308' : '#9CA3AF'} />
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-xs">
                    <p className="text-sm text-gray-600 italic line-clamp-2">"{entry.text}"</p>
                  </td>
                  <td className="px-6 py-4">
                    {entry.media ? (
                      <button 
                        onClick={() => toast('Opening media gallery...', { icon: '🖼️' })}
                        className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md active:scale-95 transition-all">
                        <ImageIcon size={14} /> 2 Files
                      </button>
                    ) : (
                      <span className="text-xs text-gray-300">No media</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                     <Badge variant={entry.status === 'Verified' ? 'success' : entry.status === 'Awarded' ? 'info' : entry.status === 'Warned' ? 'danger' : 'warning'}>
                      {entry.status}
                     </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1 sm:gap-2">
                       {entry.rating >= 4 && entry.status !== 'Awarded' && (
                         <button 
                           onClick={() => handleAction(entry.id, 'Awarded', 'Bonus awarded to worker for excellent service')}
                           className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 active:scale-95 rounded-lg transition-all" title="Reward Eligible">
                           <Gift size={18} />
                         </button>
                       )}
                       {entry.rating <= 2 && entry.status !== 'Warned' && (
                         <button 
                           onClick={() => handleAction(entry.id, 'Warned', 'Warning issued to worker')}
                           className="p-2 text-gray-400 hover:text-orange-600 hover:bg-orange-50 active:scale-95 rounded-lg transition-all" title="Issue Warning">
                           <AlertTriangle size={18} />
                         </button>
                       )}
                       <button 
                         onClick={() => handleRemove(entry.id)}
                         className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 active:scale-95 rounded-lg transition-all" title="Remove Feedback">
                         <Trash2 size={18} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

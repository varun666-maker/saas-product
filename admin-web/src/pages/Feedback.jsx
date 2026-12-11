import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge';
import api from '../services/api';

export default function Feedback() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadFeedback = async () => {
      try {
        const response = await api.get('/admin/feedback');
        setFeedbackList(response.feedback || []);
      } catch (error) {
        console.error('Error fetching feedback:', error);
        toast.error(error.response?.data?.message || 'Unable to load customer feedback');
      } finally {
        setIsLoading(false);
      }
    };
    loadFeedback();
  }, []);

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Ratings & User Feedback</h2>
        <p className="text-gray-500 text-sm">Customer ratings and comments submitted for completed jobs.</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              {['Worker & Job', 'Rating', 'Feedback', 'Submitted By', 'Date'].map((heading) => <th key={heading} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{heading}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr><td colSpan="5" className="text-center py-12 text-gray-400">Loading feedback…</td></tr>
              ) : feedbackList.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-12 text-gray-400">No feedback entries available.</td></tr>
              ) : feedbackList.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4"><p className="text-sm font-bold text-gray-900">{entry.job?.worker?.name || 'Worker unavailable'}</p><p className="text-[10px] text-blue-500 font-bold">{entry.job?.categoryName} · {entry.job?.id?.slice(-6)}</p></td>
                  <td className="px-6 py-4"><div className="flex items-center gap-1"><span className="text-sm font-black text-gray-800">{entry.rating}</span><Star size={14} fill={entry.rating >= 4 ? '#EAB308' : 'none'} color={entry.rating >= 4 ? '#EAB308' : '#9CA3AF'} /></div></td>
                  <td className="px-6 py-4 max-w-md text-sm text-gray-600">{entry.comment || 'No written comment'}</td>
                  <td className="px-6 py-4"><Badge variant="info">{entry.submittedBy}</Badge></td>
                  <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">{new Date(entry.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

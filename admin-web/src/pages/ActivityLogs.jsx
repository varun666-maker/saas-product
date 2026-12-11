import React, { useEffect, useState } from 'react';
import { Activity, Briefcase, CreditCard, Search, ShieldAlert, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const icons = { registration: UserPlus, job: Briefcase, dispute: ShieldAlert, payment: CreditCard };
const colors = {
  registration: 'text-purple-600 bg-purple-50',
  job: 'text-blue-600 bg-blue-50',
  dispute: 'text-red-600 bg-red-50',
  payment: 'text-green-600 bg-green-50',
};

export default function ActivityLogs() {
  const [activities, setActivities] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadActivities = async () => {
      try {
        const response = await api.get('/admin/activity');
        setActivities(response.activities || []);
      } catch (error) {
        console.error('Error fetching activity:', error);
        toast.error(error.response?.data?.message || 'Unable to load activity records');
      } finally {
        setIsLoading(false);
      }
    };
    loadActivities();
  }, []);

  const visibleActivities = activities.filter((entry) => `${entry.user} ${entry.action} ${entry.type}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between gap-4">
        <div><h2 className="text-2xl font-bold text-gray-800">System Activity</h2><p className="text-gray-500 text-sm">Recent worker, job, dispute, and payment events.</p></div>
        <div className="relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder="Search events…" className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 shadow-sm" /></div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-50">
          {isLoading ? <p className="p-10 text-center text-gray-400">Loading activity…</p> : visibleActivities.length === 0 ? <p className="p-10 text-center text-gray-400">No activity records found.</p> : visibleActivities.map((entry) => {
            const Icon = icons[entry.type] || Activity;
            return <div key={entry.id} className="p-5 flex items-start gap-5 hover:bg-gray-50/50"><div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colors[entry.type] || 'text-gray-600 bg-gray-50'}`}><Icon size={23} /></div><div className="flex-1"><div className="flex items-center justify-between gap-4 mb-1"><p className="text-sm font-black text-gray-900 capitalize">{entry.type}</p><span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest whitespace-nowrap">{entry.time}</span></div><p className="text-sm text-gray-600 leading-relaxed">{entry.action}</p><span className="text-xs font-bold text-gray-400">{entry.user}</span></div></div>;
          })}
        </div>
      </div>
    </div>
  );
}

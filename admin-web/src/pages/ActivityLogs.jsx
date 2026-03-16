import React from 'react';
import { 
  Activity, 
  UserMinus, 
  RefreshCcw, 
  Wallet, 
  Store, 
  Search, 
  Clock 
} from 'lucide-react';

const mockLogs = [
  { id: 1, type: 'Security', user: 'Admin Jane', action: 'Suspended worker John Doe for poor rating.', time: '10 mins ago', icon: UserMinus, color: 'text-red-600 bg-red-50' },
  { id: 2, type: 'Operations', user: 'System', action: 'Automatically reassigned Job #4524 to Vikram Singh.', time: '22 mins ago', icon: RefreshCcw, color: 'text-blue-600 bg-blue-50' },
  { id: 3, type: 'Financial', user: 'Admin Jane', action: 'Adjusted wallet balance for Rajesh Kumar (+₹200 bonus).', time: '1 hour ago', icon: Wallet, color: 'text-green-600 bg-green-50' },
  { id: 4, type: 'Partner', user: 'Admin Roy', action: 'Added new supplier "Everest Electricals".', time: '3 hours ago', icon: Store, color: 'text-indigo-600 bg-indigo-50' },
  { id: 5, type: 'Security', user: 'System', action: 'KYC documents approved for mike Ross.', time: '5 hours ago', icon: Activity, color: 'text-purple-600 bg-purple-50' },
  { id: 6, type: 'System', user: 'CronJob', action: 'Nightly database backup completed successfully.', time: '12 hours ago', icon: Clock, color: 'text-gray-600 bg-gray-50' },
];

export default function ActivityLogs() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">System Activity Logs</h2>
          <p className="text-gray-500 text-sm">Audit trail of all administrative and system-generated events.</p>
        </div>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search events..." 
            className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-50">
          {mockLogs.map((log) => (
            <div key={log.id} className="p-5 hover:bg-gray-50/50 transition-all flex items-start gap-5">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${log.color}`}>
                <log.icon size={24} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                   <p className="text-sm font-black text-gray-900">{log.type}</p>
                   <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{log.time}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2 leading-relaxed">{log.action}</p>
                <div className="flex items-center gap-1.5">
                   <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-600 font-bold">A</div>
                   <span className="text-xs font-bold text-gray-400">Performed by {log.user}</span>
                </div>
              </div>
              <button className="px-3 py-1 bg-gray-50 text-[10px] font-bold text-gray-400 rounded-lg hover:text-blue-600 hover:bg-blue-50 transition-all border border-gray-100 self-center">
                Details
              </button>
            </div>
          ))}
        </div>
        <div className="p-6 bg-gray-50/30 border-t border-gray-50 flex justify-center">
           <button className="text-sm font-bold text-blue-600 flex items-center gap-2 hover:underline">
             Load older activities
           </button>
        </div>
      </div>
    </div>
  );
}

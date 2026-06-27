import React, { useState } from 'react';
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  Search, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';

const initialLedger = [
  { id: 1, worker: 'Rajesh Kumar', jobId: 'JOB-4521', earnings: 450, commission: 45, bonus: 0, penalty: 0, balance: 2450 },
  { id: 2, worker: 'Suresh Sharma', jobId: 'JOB-4522', earnings: 600, commission: 60, bonus: 50, penalty: 0, balance: 1800 },
  { id: 3, worker: 'Anil Verma', jobId: 'JOB-4523', earnings: 1200, commission: 120, bonus: 0, penalty: 100, balance: 4200 },
  { id: 4, worker: 'Vikram Singh', jobId: 'JOB-4525', earnings: 2500, commission: 250, bonus: 200, penalty: 0, balance: 3100 },
];

export default function Payments() {
  const [ledger, setLedger] = useState(initialLedger);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLedger = ledger.filter(row => 
    row.worker.toLowerCase().includes(searchQuery.toLowerCase()) || 
    row.jobId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Payments & Wallet Ledger</h2>
          <p className="text-gray-500 text-sm">Manage commissions, worker earnings, and payout approvals.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => toast.success('Approved 12 pending requests. Transfering ₹16,400.')}
            className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 active:scale-95 font-bold transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2">
            <CheckCircle size={18} /> Approve Bulk Payouts
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center justify-between shadow-sm">
           <div>
             <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Total Commissions</p>
             <h4 className="text-2xl font-black text-blue-600">₹42,500</h4>
           </div>
           <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
             <DollarSign size={24} />
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center justify-between shadow-sm">
           <div>
             <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Payouts Pending</p>
             <h4 className="text-2xl font-black text-amber-600">12 Requests</h4>
           </div>
           <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
             <Wallet size={24} />
           </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center justify-between shadow-sm">
           <div>
             <p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">Commission Rate</p>
             <h4 className="text-2xl font-black text-gray-900">10% Default</h4>
           </div>
           <div className="w-12 h-12 bg-gray-50 text-gray-600 rounded-2xl flex items-center justify-center">
             <ArrowUpRight size={24} />
           </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
        <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
           <h3 className="font-bold text-gray-800 w-full sm:w-auto">Transaction History</h3>
           <div className="relative w-full sm:w-64">
             <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
             <input 
               type="text" 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               placeholder="Search worker or Job ID..." 
               className="w-full pl-9 pr-4 py-2 sm:py-1.5 bg-blue-50/30 border border-blue-100 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
             />
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Worker</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Job ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Earnings</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Commission</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-pink-600">Penalty</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Wallet Bal.</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-400 font-medium">No ledger records found.</td>
                </tr>
              ) : filteredLedger.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-gray-900 truncate">{row.worker}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-blue-600 font-bold">{row.jobId}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-900">₹{row.earnings}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-blue-600">+₹{row.commission}</td>
                  <td className="px-6 py-4 text-sm font-bold text-red-500">
                    {row.penalty > 0 ? `-₹${row.penalty}` : '--'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-black text-gray-900">₹{row.balance}</span>
                  </td>
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <button 
                      onClick={() => toast(`Loading detailed ledger for ${row.worker}...`, { icon: '📊' })}
                      className="px-3 py-1.5 bg-gray-50 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-100 active:scale-95 transition-all border border-gray-200">
                      View Ledger
                    </button>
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

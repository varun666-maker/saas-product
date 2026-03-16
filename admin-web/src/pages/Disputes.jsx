import React, { useState } from 'react';
import { 
  AlertOctagon, 
  MessageSquare, 
  RefreshCcw, 
  ShieldAlert, 
  CheckCircle2, 
  UserX,
  ArrowRight
} from 'lucide-react';
import Badge from '../components/Badge';

const mockDisputes = [
  { id: 'DIS-101', jobId: 'JOB-4501', customer: 'Bob Johnson', worker: 'John Doe', type: 'Quality Issue', status: 'Open', priority: 'High' },
  { id: 'DIS-102', jobId: 'JOB-4498', customer: 'Alice Smith', worker: 'Rajesh Kumar', type: 'Overcharging', status: 'In Review', priority: 'Medium' },
  { id: 'DIS-103', jobId: 'JOB-4515', customer: 'Irfan Khan', worker: 'Vikram Singh', type: 'Late Arrival', status: 'Resolved', priority: 'Low' },
  { id: 'DIS-104', jobId: 'JOB-4522', customer: 'Rahul Gupta', worker: 'Suresh Sharma', type: 'Damaged Property', status: 'Open', priority: 'Critical' },
];

export default function Disputes() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Disputes & Complaints</h2>
          <p className="text-gray-500 text-sm">Resolve conflicts between customers and service providers.</p>
        </div>
        <div className="bg-red-50 px-4 py-2 rounded-xl flex items-center gap-3 border border-red-100">
          <AlertOctagon className="text-red-600 animate-pulse" size={20} />
          <span className="text-sm font-bold text-red-800">12 Unresolved Complaints</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Complaint ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Issue Type</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Involved Parties</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mockDisputes.map((dispute) => (
                <tr key={dispute.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-red-600">{dispute.id}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">{dispute.jobId}</p>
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
                    <button className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-50">
                      Take Action
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4">
           <h4 className="font-bold text-gray-800 flex items-center gap-2">
             <RefreshCcw size={18} className="text-blue-600" /> Resolution Tools
           </h4>
           <div className="grid grid-cols-2 gap-3">
              <button className="p-3 bg-gray-50 hover:bg-blue-50 text-blue-600 rounded-xl border border-transparent hover:border-blue-100 transition-all flex flex-col items-center gap-2">
                 <RefreshCcw size={20} />
                 <span className="text-xs font-bold">Issue Refund</span>
              </button>
              <button className="p-3 bg-gray-50 hover:bg-orange-50 text-orange-600 rounded-xl border border-transparent hover:border-orange-100 transition-all flex flex-col items-center gap-2">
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
    </div>
  );
}

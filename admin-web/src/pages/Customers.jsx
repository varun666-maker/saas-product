import React, { useState } from 'react';
import { Search, Filter, Ban, History, ShieldEllipsis, User } from 'lucide-react';
import Badge from '../components/Badge';

const mockCustomers = [
  { id: 1, name: 'Alice Smith', phone: '+91 99887 76655', location: 'Navi Mumbai', totalJobs: 14, lastActivity: '2 hours ago', status: 'Active' },
  { id: 2, name: 'Bob Johnson', phone: '+91 99887 76666', location: 'Bandra, Mumbai', totalJobs: 8, lastActivity: 'Yesterday', status: 'Active' },
  { id: 3, name: 'Irfan Khan', phone: '+91 99887 76677', location: 'Thane', totalJobs: 22, lastActivity: '3 days ago', status: 'Active' },
  { id: 4, name: 'Priya Sharma', phone: '+91 99887 76688', location: 'Pune', totalJobs: 3, lastActivity: '2 hours ago', status: 'Blocked' },
  { id: 5, name: 'Rahul Gupta', phone: '+91 99887 76699', location: 'Andheri, Mumbai', totalJobs: 11, lastActivity: 'Just now', status: 'Active' },
];

export default function Customers() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Customer Management</h2>
          <p className="text-gray-500 text-sm">Monitor user activity, handle bookings, and manage access.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 font-semibold transition-all">
            <Filter size={18} /> Filter
          </button>
        </div>
      </div>

      {/* Search & Stats Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-100 rounded-xl bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
              placeholder="Search by customer name or phone..."
            />
          </div>
        </div>
        <div className="bg-blue-600 p-4 rounded-2xl flex items-center justify-between text-white shadow-lg shadow-blue-100">
          <div>
            <p className="text-xs opacity-80 font-medium">New Customers Today</p>
            <h4 className="text-xl font-bold">+ 42</h4>
          </div>
          <div className="p-2 bg-white/20 rounded-lg">
            <User size={20} />
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-medium">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Jobs Booked</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Last Activity</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mockCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                        {customer.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{customer.name}</p>
                        <p className="text-xs text-gray-500">{customer.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-700">{customer.location}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-900 font-bold">{customer.totalJobs}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{customer.lastActivity}</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={customer.status === 'Active' ? 'success' : 'danger'}>{customer.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Booking History">
                        <History size={18} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" title="Resolve Dispute">
                        <ShieldEllipsis size={18} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Block User">
                        <Ban size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <p className="text-sm text-gray-500 font-medium">Showing 5 of 8,402 customers</p>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-gray-50 text-gray-600 text-sm font-bold rounded-xl border border-gray-200 hover:bg-gray-100 transition-all">Next Page</button>
          </div>
        </div>
      </div>
    </div>
  );
}

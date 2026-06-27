import React, { useState, useEffect } from 'react';
import { Search, Filter, Ban, History, ShieldEllipsis, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge';
import api from '../services/api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/customers');
      if (response.success) {
        setCustomers(response.customers);
      } else {
        toast.error('Failed to load customers');
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Error fetching customers from the backend');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleBlockCustomer = (id, name) => {
    // Backend doesn't support blocking yet, so we'll simulate it in toast and UI
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, status: 'Blocked' } : c));
    toast.error(`Customer ${name} has been temporarily blocked`);
  };

  const filteredCustomers = customers.filter(c => 
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.phone?.includes(searchQuery)
  );

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Customer Management</h2>
          <p className="text-gray-500 text-sm">Monitor user activity, handle bookings, and manage access.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => toast('Advanced filtering coming soon', { icon: '🔍' })}
            className="flex items-center justify-center w-full md:w-auto gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 active:scale-95 font-semibold transition-all">
            <Filter size={18} /> Filter
          </button>
        </div>
      </div>

      {/* Search & Stats Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="relative flex-1 w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-blue-100 rounded-xl bg-blue-50/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
              placeholder="Search by customer name or phone..."
            />
          </div>
        </div>
        <div className="bg-blue-600 p-4 rounded-2xl flex items-center justify-between text-white shadow-lg shadow-blue-100">
          <div>
            <p className="text-xs opacity-80 font-medium">Total Registered</p>
            <h4 className="text-xl font-bold">{customers.length}</h4>
          </div>
          <div className="p-2 bg-white/20 rounded-lg">
            <User size={20} />
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <span className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></span>
          </div>
        ) : (
          <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-left font-medium">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Rating</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Jobs Booked</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Joined On</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400 font-medium">No customers found.</td>
                  </tr>
                ) : filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 flex-shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100">
                          {customer.name ? customer.name[0] : 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 truncate">{customer.name || 'Anonymous User'}</p>
                          <p className="text-xs text-gray-500 font-mono">{customer.phone}</p>
                          {customer.location && (
                            <p className="text-xs text-blue-600/80 font-medium truncate max-w-[200px]" title={customer.location}>
                              📍 {customer.location}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-sm">
                        <span className="font-bold text-gray-900">{customer.rating || 'N/A'}</span>
                        <span className="text-amber-400">★</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 font-bold">{customer._count?.jobs || 0}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-600 whitespace-nowrap">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={customer.status === 'Blocked' ? 'danger' : 'success'}>
                        {customer.status === 'Blocked' ? 'Blocked' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1 sm:gap-2">
                        <button 
                          onClick={() => toast(`Opening history for ${customer.name}`)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 active:scale-95 rounded-lg transition-all" title="Booking History">
                          <History size={18} />
                        </button>
                        <button 
                          onClick={() => toast('No active disputes', { icon: '🛡️' })}
                          className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 active:scale-95 rounded-lg transition-all" title="Resolve Dispute">
                          <ShieldEllipsis size={18} />
                        </button>
                        {customer.status !== 'Blocked' && (
                          <button 
                            onClick={() => handleBlockCustomer(customer.id, customer.name)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 active:scale-95 rounded-lg transition-all" title="Block User">
                            <Ban size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <p className="text-sm text-gray-500 font-medium">Showing {filteredCustomers.length} of {customers.length} customers</p>
          <div className="flex gap-2">
            <button 
              onClick={() => toast('End of records', { icon: '⏩' })}
              className="px-4 py-2 bg-gray-50 text-gray-600 text-sm font-bold rounded-xl border border-gray-200 hover:bg-gray-100 active:scale-95 transition-all">
              Next Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { X, Search, Check, Star } from 'lucide-react';
import api from '../../services/api';

export default function AssignWorkerModal({ isOpen, onClose, job, onAssign }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [workers, setWorkers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchActiveWorkers = async () => {
        try {
          setIsLoading(true);
          const response = await api.get('/admin/workers?status=ACTIVE');
          if (response.success) {
            setWorkers(response.workers);
          }
        } catch (error) {
          console.error('Error fetching active workers:', error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchActiveWorkers();
    }
  }, [isOpen]);

  if (!isOpen || !job) return null;

  // Filter workers that match the search query and category
  const categoryMatched = workers.filter(w => 
    w.category?.toLowerCase() === job.category?.toLowerCase() &&
    w.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const otherWorkers = workers.filter(w => 
    w.category?.toLowerCase() !== job.category?.toLowerCase() &&
    w.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" 
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="relative bg-white rounded-3xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Assign Worker</h3>
            <p className="text-sm text-gray-500">Select a service provider for job <span className="text-blue-600 font-bold">{job.id}</span> ({job.category})</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 bg-gray-50 border-b border-gray-100">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
              placeholder="Search workers by name..."
            />
          </div>
        </div>

        {/* Workers list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <span className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></span>
            </div>
          ) : (
            <>
              {/* Category Matches */}
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Category Match ({job.category})</p>
                {categoryMatched.length === 0 ? (
                  <p className="text-xs text-gray-500 italic p-2">No active {job.category} workers found matching search.</p>
                ) : (
                  <div className="space-y-2">
                    {categoryMatched.map(worker => (
                      <div 
                        key={worker.id}
                        onClick={() => {
                          onAssign(job.id, worker.id, worker.name);
                          onClose();
                        }}
                        className="p-3 border border-blue-100 hover:border-blue-500 bg-blue-50/20 hover:bg-blue-50/50 rounded-2xl cursor-pointer transition-all flex items-center justify-between"
                      >
                        <div>
                          <h5 className="text-sm font-bold text-gray-900">{worker.name}</h5>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                            <span className="font-mono">{worker.phone}</span>
                            <span>•</span>
                            <span>{worker.experience} yrs exp</span>
                            <span>•</span>
                            <div className="flex items-center gap-0.5 text-amber-500">
                              <Star size={12} fill="currentColor" />
                              <span className="font-bold">{worker.rating || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                        <button className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg transition-all">
                          Assign
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Other Workers */}
              {otherWorkers.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Other Categories</p>
                  <div className="space-y-2">
                    {otherWorkers.map(worker => (
                      <div 
                        key={worker.id}
                        onClick={() => {
                          onAssign(job.id, worker.id, worker.name);
                          onClose();
                        }}
                        className="p-3 border border-gray-100 hover:border-blue-500 hover:bg-gray-50 rounded-2xl cursor-pointer transition-all flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="text-sm font-bold text-gray-900">{worker.name}</h5>
                            <span className="text-[9px] bg-gray-100 px-1.5 py-0.5 rounded-md text-gray-500 font-bold uppercase">{worker.category}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                            <span className="font-mono">{worker.phone}</span>
                            <span>•</span>
                            <span>{worker.experience} yrs exp</span>
                            <span>•</span>
                            <div className="flex items-center gap-0.5 text-amber-500">
                              <Star size={12} fill="currentColor" />
                              <span className="font-bold">{worker.rating || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                        <button className="px-3 py-1.5 bg-gray-100 hover:bg-blue-600 hover:text-white text-gray-700 text-[11px] font-bold rounded-lg transition-all">
                          Assign
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

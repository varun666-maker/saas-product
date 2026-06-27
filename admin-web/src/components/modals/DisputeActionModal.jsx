import React, { useState, useEffect } from 'react';
import { X, Check, ShieldAlert, RotateCcw, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DisputeActionModal({ isOpen, onClose, dispute, onAction }) {
  const [adminNotes, setAdminNotes] = useState('');
  const [status, setStatus] = useState('In Review');

  useEffect(() => {
    if (dispute) {
      setAdminNotes(dispute.adminNotes || '');
      setStatus(dispute.status === 'Open' ? 'In Review' : dispute.status);
    }
  }, [dispute]);

  if (!isOpen || !dispute) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!adminNotes.trim()) {
      toast.error('Please enter admin notes / remarks before updating');
      return;
    }

    onAction(dispute.id, {
      status,
      adminNotes: adminNotes.trim()
    });
    onClose();
  };

  const handleRefund = () => {
    toast.success(`Refund of payment for job ${dispute.jobId} has been initiated`);
    setAdminNotes(prev => prev ? prev + '\n- Refund initiated.' : '- Refund initiated.');
  };

  const handleSuspendWorker = () => {
    toast.error(`Worker ${dispute.worker} has been temporarily restricted`);
    setAdminNotes(prev => prev ? prev + `\n- Suspended worker ${dispute.worker}.` : `- Suspended worker ${dispute.worker}.`);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Resolve Dispute</h3>
            <p className="text-sm text-gray-500">Complaint <span className="text-red-600 font-bold">{dispute.id}</span> (Job: {dispute.jobId})</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Dispute Card Details */}
          <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 text-xs space-y-2 text-gray-700">
            <div className="flex justify-between">
              <span className="font-bold uppercase tracking-wider text-gray-400">Issue Type:</span>
              <span className="font-black text-red-700">{dispute.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold uppercase tracking-wider text-gray-400">Customer:</span>
              <span className="font-bold text-gray-900">{dispute.customer}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold uppercase tracking-wider text-gray-400">Worker:</span>
              <span className="font-bold text-gray-900">{dispute.worker}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold uppercase tracking-wider text-gray-400">Priority Level:</span>
              <span className={`px-2 py-0.5 rounded-md font-bold uppercase tracking-tight text-[10px] ${
                dispute.priority === 'Critical' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700'
              }`}>{dispute.priority}</span>
            </div>
          </div>

          {/* Quick Resolution Controls */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Quick Actions</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRefund}
                className="py-2.5 px-3 bg-gray-50 border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-100 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <RotateCcw size={14} /> Issue Refund
              </button>
              <button
                type="button"
                onClick={handleSuspendWorker}
                className="py-2.5 px-3 bg-gray-50 border border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-100 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <AlertTriangle size={14} /> Suspend Worker
              </button>
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Update Status</label>
            <div className="flex gap-2">
              {['In Review', 'Resolved'].map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex-1 py-2 px-3 border rounded-xl text-xs font-bold transition-all ${
                    status === s
                      ? s === 'Resolved'
                        ? 'bg-green-50 border-green-200 text-green-600'
                        : 'bg-amber-50 border-amber-200 text-amber-600'
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Remarks/Notes */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Admin Remarks & Notes</label>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Detail out the resolution steps or feedback received..."
              rows={3}
              className="block w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium resize-none"
            />
          </div>

          <div className="pt-4 flex gap-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-gray-50 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 transition-all text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 text-sm flex items-center justify-center gap-2"
            >
              <Check size={18} strokeWidth={3} /> Submit Resolution
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

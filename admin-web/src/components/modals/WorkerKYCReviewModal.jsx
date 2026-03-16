import React from 'react';
import { X, Check, Slash } from 'lucide-react';

export default function WorkerKYCReviewModal({ worker, isOpen, onClose }) {
  if (!isOpen || !worker) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white relative z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-900">KYC Verification Review</h3>
            <p className="text-sm text-gray-500">Reviewing documents for {worker.name}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-all text-gray-400"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* ID Document */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-4 uppercase tracking-wider italic">Gvt. ID Document (Aadhar/PAN)</p>
              <div className="aspect-[4/3] bg-gray-100 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                <div className="text-center p-6 text-gray-400">
                  <p className="font-bold text-lg mb-2 text-gray-800 underline">ID_BACK_SCAN_001.jpg</p>
                  <p className="text-sm">Click to view full size</p>
                </div>
              </div>
            </div>

            {/* Selfie Verification */}
            <div>
              <p className="text-sm font-bold text-gray-600 mb-4 uppercase tracking-wider italic">Worker Selfie Verification</p>
              <div className="aspect-[1/1] bg-gray-100 rounded-full border-2 border-dashed border-gray-200 mx-auto max-w-[280px] flex items-center justify-center overflow-hidden">
                <div className="text-center p-6 text-gray-400">
                  <p className="font-bold mb-2 text-gray-800">SELFIE_AUTH_001.jpg</p>
                  <p className="text-xs">Liveness Check Passed</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <h4 className="font-bold text-blue-800 mb-2">Worker Details</h4>
            <div className="grid grid-cols-2 gap-y-3">
              <div>
                <p className="text-xs text-blue-600">Full Name</p>
                <p className="text-sm font-bold text-blue-900">{worker.name}</p>
              </div>
              <div>
                <p className="text-xs text-blue-600">Verification Date</p>
                <p className="text-sm font-bold text-blue-900">March 16, 2026</p>
              </div>
              <div>
                <p className="text-xs text-blue-600">Document Type</p>
                <p className="text-sm font-bold text-blue-900">Aadhar Card</p>
              </div>
              <div>
                <p className="text-xs text-blue-600">Issue Country</p>
                <p className="text-sm font-bold text-blue-900">India</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 flex gap-4 bg-gray-50">
          <button 
            className="flex-1 py-3 px-6 bg-white border border-gray-200 text-red-600 font-bold rounded-2xl hover:bg-red-50 transition-all flex items-center justify-center gap-2"
          >
            <Slash size={18} /> Reject Documents
          </button>
          <button 
            className="flex-1 py-3 px-6 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
          >
            <Check size={18} strokeWidth={3} /> Approve Worker
          </button>
        </div>
      </div>
    </div>
  );
}

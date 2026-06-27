import React from 'react';
import { X, Clock, MapPin, User, Briefcase, Phone, MessageSquare, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Badge from '../Badge';

export default function JobDetailsModal({ job, isOpen, onClose }) {
  if (!isOpen || !job) return null;

  const statusOrder = ['OPEN', 'ACCEPTED', 'ON_THE_WAY', 'WORK_STARTED', 'COMPLETED', 'CLOSED'];
  const currentIndex = statusOrder.indexOf(job.status?.toUpperCase() || 'OPEN');
  
  const steps = statusOrder.map((label, index) => {
    let status = 'upcoming';
    if (index < currentIndex || job.status?.toUpperCase() === 'CLOSED') {
      status = 'completed';
    } else if (index === currentIndex) {
      status = 'current';
    }
    return { label, status };
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-[2rem] w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-gray-100">
        
        {/* Header */}
        <div className="p-8 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <Briefcase size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-black text-gray-900">{job.id}</h3>
                <Badge variant="info">{job.status}</Badge>
              </div>
              <p className="text-sm text-gray-500 font-medium">{job.category} Service Request</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-gray-50 rounded-2xl transition-all text-gray-400">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-gray-50/30">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Flow */}
            <div className="lg:col-span-2 space-y-8">
              {/* Status Timeline */}
              <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm transition-all duration-300">
                <h4 className="font-bold text-gray-900 mb-8 italic uppercase tracking-widest text-xs flex items-center gap-2 text-indigo-500">
                  <Clock size={14} /> Job Status Flow
                </h4>
                <div className="relative flex justify-between">
                  {/* Line */}
                  <div className="absolute top-4 left-0 w-full h-0.5 bg-gray-100 px-8" />
                  
                  {steps.map((step, idx) => (
                    <div key={idx} className="relative z-10 flex flex-col items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-500
                        ${step.status === 'completed' ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' : 
                          step.status === 'current' ? 'bg-white border-blue-600 animate-pulse' : 'bg-white border-gray-200 text-gray-300'}
                      `}>
                        {step.status === 'completed' ? <CheckCircle2 size={16} /> : <div className={`w-2 h-2 rounded-full ${step.status === 'current' ? 'bg-blue-600' : 'bg-gray-200'}`} />}
                      </div>
                      <span className={`text-[10px] font-black tracking-tighter text-center max-w-[60px] 
                        ${step.status === 'upcoming' ? 'text-gray-300' : 'text-gray-900'}
                      `}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interaction Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                   <h5 className="font-black text-xs text-blue-600 uppercase mb-4 flex items-center gap-2">
                     <User size={14} /> Customer Profile
                   </h5>
                   <p className="text-lg font-bold text-gray-900 mb-1">{job.customer}</p>
                   <p className="text-sm text-gray-500 mb-4 flex items-center gap-1.5 font-medium italic"><MapPin size={14} /> {job.location}</p>
                   <button className="w-full py-2.5 bg-gray-50 text-blue-600 font-bold text-xs rounded-xl hover:bg-blue-50 transition-all border border-blue-50">
                     View Complete History
                   </button>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
                   <h5 className="font-black text-xs text-indigo-600 uppercase mb-4 flex items-center gap-2">
                     <User size={14} /> Assigned Worker
                   </h5>
                   {job.worker !== '--' ? (
                     <>
                       <p className="text-lg font-bold text-gray-900 mb-1">{job.worker}</p>
                       <p className="text-sm text-gray-500 mb-4 flex items-center gap-1.5 font-medium italic"><Phone size={14} /> +91 XXXX XXXX</p>
                       <button className="w-full py-2.5 bg-indigo-50 text-indigo-600 font-bold text-xs rounded-xl hover:bg-indigo-100 transition-all border border-indigo-50">
                         Reassign Worker
                       </button>
                     </>
                   ) : (
                     <div className="py-2 text-center">
                        <p className="text-xs font-bold text-amber-600 mb-4 italic">No worker assigned yet</p>
                        <button className="w-full py-2.5 bg-amber-600 text-white font-bold text-xs rounded-xl hover:bg-amber-700 transition-all shadow-lg shadow-amber-100">
                          Manually Assign
                        </button>
                     </div>
                   )}
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="space-y-6">
               <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                 <h4 className="font-bold text-gray-900 mb-6 italic uppercase tracking-widest text-xs">Order Summary</h4>
                 <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="text-gray-400 italic">Service Charge</span>
                      <span className="text-gray-900">₹1,100</span>
                    </div>
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="text-gray-400 italic">Convenience Fee</span>
                      <span className="text-gray-900">₹100</span>
                    </div>
                    <div className="h-px bg-gray-50 my-2"></div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-900 font-black italic">Total Price</span>
                      <span className="text-xl font-black text-blue-600">{job.price}</span>
                    </div>
                 </div>
               </div>

               <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex flex-col gap-3">
                  <h4 className="font-black text-xs text-amber-800 uppercase flex items-center gap-2">
                    <AlertTriangle size={14} /> Admin Actions
                  </h4>
                  <button className="w-full py-3 bg-white text-orange-600 font-bold text-xs rounded-xl border border-orange-100 hover:bg-orange-50 transition-all">
                    Cancel Job (Issue Refund)
                  </button>
                  <button className="w-full py-3 bg-white text-blue-600 font-bold text-xs rounded-xl border border-blue-100 hover:bg-blue-50 transition-all">
                    Resolve Dispute
                  </button>
               </div>
            </div>

          </div>
        </div>

        <div className="p-8 border-t border-gray-100 bg-white flex justify-end gap-3">
          <button onClick={onClose} className="px-8 py-3 text-gray-500 font-bold hover:text-gray-900 transition-all">Close</button>
          <button className="px-10 py-3 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100">
            Post Update to User
          </button>
        </div>

      </div>
    </div>
  );
}

const now = new Date().toISOString();
const worker = { id: 'demo-worker-1', name: 'Rajesh Kumar', phone: '+919876543210', category: 'Plumbing', experience: 5, rating: 4.8, completedJobs: 126, status: 'ACTIVE', createdAt: now, kycDoc: null };
const customer = { id: 'demo-customer-1', name: 'Rajesh', phone: '+919876543215', rating: 4.7, createdAt: now, location: 'Bengaluru', _count: { jobs: 4 } };
const job = { id: 'demo-job-4521', categoryId: 1, categoryName: 'Plumbing', description: 'Kitchen sink leak repair', status: 'OPEN', price: 850, address: 'Indiranagar, Bengaluru', urgency: false, createdAt: now, updatedAt: now, customer, worker: null, timeline: [] };
const dispute = { id: 'demo-dispute-1', jobId: job.id, reason: 'Repair required a follow-up visit', status: 'PENDING', adminNotes: null, createdAt: now, job: { categoryName: job.categoryName, customer, worker } };
const supplier = { id: 'demo-supplier-1', name: 'Metro Hardware', category: 'Hardware & Tools', address: 'MG Road, Bengaluru', phone: '+919900112233', distance: '2 km', discount: '15% OFF' };
const payment = { id: 'demo-payment-1', jobId: job.id, amount: 850, method: 'UPI', status: 'COMPLETED', transactionId: 'demo-txn-4521', createdAt: now, job: { id: job.id, categoryName: job.categoryName, worker } };
const feedback = { id: 'demo-feedback-1', rating: 5, comment: 'Quick and professional service.', submittedBy: 'CUSTOMER', createdAt: now, job: { id: job.id, categoryName: job.categoryName, worker } };
const workers = [worker,
  { ...worker, id: 'demo-worker-2', name: 'Suresh Patel', phone: '+919876543211', category: 'Electrical', experience: 8, rating: 4.6, completedJobs: 94, status: 'ACTIVE' },
  { ...worker, id: 'demo-worker-3', name: 'Meera Nair', phone: '+919876543212', category: 'Cleaning', experience: 3, rating: 4.9, completedJobs: 62, status: 'PENDING' },
  { ...worker, id: 'demo-worker-4', name: 'Vikram Singh', phone: '+919876543213', category: 'AC Repair', experience: 6, rating: 4.5, completedJobs: 108, status: 'SUSPENDED' },
];
const customers = [customer,
  { ...customer, id: 'demo-customer-2', name: 'Arjun Rao', phone: '+919876543216', rating: 4.5, _count: { jobs: 7 } },
  { ...customer, id: 'demo-customer-3', name: 'Priya Menon', phone: '+919876543217', rating: 4.9, _count: { jobs: 2 } },
  { ...customer, id: 'demo-customer-4', name: 'Karan Shah', phone: '+919876543218', rating: 4.2, _count: { jobs: 5 } },
];
const jobs = [job,
  { ...job, id: 'demo-job-4522', categoryName: 'Electrical', description: 'Ceiling fan installation', status: 'ACCEPTED', price: 1200, worker: workers[1] },
  { ...job, id: 'demo-job-4523', categoryName: 'Cleaning', description: 'Two-bedroom deep cleaning', status: 'COMPLETED', price: 1800, worker: workers[2] },
  { ...job, id: 'demo-job-4524', categoryName: 'AC Repair', description: 'Air conditioner inspection', status: 'ON_THE_WAY', price: 650, worker: workers[3] },
];
const disputes = [dispute,
  { ...dispute, id: 'demo-dispute-2', jobId: jobs[1].id, reason: 'Technician arrived later than scheduled', job: { categoryName: jobs[1].categoryName, customer: customers[1], worker: workers[1] } },
  { ...dispute, id: 'demo-dispute-3', jobId: jobs[2].id, reason: 'Customer requested a partial refund', status: 'RESOLVED', adminNotes: 'Resolved with customer confirmation.', job: { categoryName: jobs[2].categoryName, customer: customers[2], worker: workers[2] } },
  { ...dispute, id: 'demo-dispute-4', jobId: jobs[3].id, reason: 'Replacement part still pending', job: { categoryName: jobs[3].categoryName, customer: customers[3], worker: workers[3] } },
];
const suppliers = [supplier,
  { ...supplier, id: 'demo-supplier-2', name: 'Bright Electricals', category: 'Electrical Supplies', address: 'Jayanagar, Bengaluru', phone: '+919900112234', discount: '10% OFF' },
  { ...supplier, id: 'demo-supplier-3', name: 'Pipe & Fittings Co.', category: 'Plumbing & Pipes', address: 'Koramangala, Bengaluru', phone: '+919900112235', discount: '12% OFF' },
  { ...supplier, id: 'demo-supplier-4', name: 'CoolAir Spares', category: 'AC Parts', address: 'Whitefield, Bengaluru', phone: '+919900112236', discount: '8% OFF' },
];
const payments = [payment,
  { ...payment, id: 'demo-payment-2', jobId: jobs[1].id, amount: 1200, method: 'CARD', status: 'PENDING', transactionId: null, job: { id: jobs[1].id, categoryName: jobs[1].categoryName, worker: workers[1] } },
  { ...payment, id: 'demo-payment-3', jobId: jobs[2].id, amount: 1800, method: 'UPI', transactionId: 'demo-txn-4523', job: { id: jobs[2].id, categoryName: jobs[2].categoryName, worker: workers[2] } },
  { ...payment, id: 'demo-payment-4', jobId: jobs[3].id, amount: 650, method: 'CASH', status: 'FAILED', transactionId: null, job: { id: jobs[3].id, categoryName: jobs[3].categoryName, worker: workers[3] } },
];
const feedbackEntries = [feedback,
  { ...feedback, id: 'demo-feedback-2', rating: 4, comment: 'Good work and clear communication.', job: { id: jobs[1].id, categoryName: jobs[1].categoryName, worker: workers[1] } },
  { ...feedback, id: 'demo-feedback-3', rating: 5, comment: 'The team was punctual and thorough.', job: { id: jobs[2].id, categoryName: jobs[2].categoryName, worker: workers[2] } },
  { ...feedback, id: 'demo-feedback-4', rating: 3, comment: 'Service was okay; follow-up took time.', job: { id: jobs[3].id, categoryName: jobs[3].categoryName, worker: workers[3] } },
];

export const mockResponses = {
  '/admin/stats': { success: true, stats: { activeWorkers: 2, totalCustomers: 4, jobsToday: 4, completedToday: 1, revenueToday: 4650, avgResponseTime: '4.2 mins', newWorkersToday: 2, growthRate: '24%', categoryData: [{ name: 'Plumbing', value: 1, color: '#3B82F6' }, { name: 'Electrical', value: 1, color: '#F59E0B' }, { name: 'Cleaning', value: 1, color: '#10B981' }, { name: 'AC Repair', value: 1, color: '#8B5CF6' }], jobTrendData: [{ name: 'Mon', jobs: 2 }, { name: 'Tue', jobs: 4 }, { name: 'Wed', jobs: 3 }, { name: 'Thu', jobs: 5 }], recentActivities: jobs.map((item, index) => ({ id: `demo-activity-${index}`, type: 'job', user: `Job #${item.id.slice(-4)}`, action: `${item.status.toLowerCase()} ${item.categoryName} request`, time: index ? `${index * 10} mins ago` : 'Just now', status: 'info' })) } },
  '/admin/workers': { success: true, workers }, '/admin/customers': { success: true, customers },
  '/admin/jobs': { success: true, jobs }, '/admin/disputes': { success: true, disputes },
  '/admin/suppliers': { success: true, suppliers }, '/admin/payments': { success: true, payments, wallets: workers.map((item, index) => ({ workerId: item.id, balance: 765 + index * 230, worker: item })) },
  '/admin/feedback': { success: true, feedback: feedbackEntries },
  '/admin/activity': { success: true, activities: [...jobs.map((item, index) => ({ id: `demo-activity-job-${index}`, type: 'job', user: `Job #${item.id.slice(-4)}`, action: `${item.status.toLowerCase()} ${item.categoryName} request`, time: `${index * 5} mins ago` })), ...payments.map((item, index) => ({ id: `demo-activity-payment-${index}`, type: 'payment', user: item.job.worker.name, action: `payment ${item.status.toLowerCase()} (${item.method})`, time: `${index * 8} mins ago` }))] },
};

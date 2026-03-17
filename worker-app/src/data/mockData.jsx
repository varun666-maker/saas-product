export const SERVICE_CATEGORIES = [
  { id: 1, name: 'Plumbing', color: '#0d9488', jobs: 234 },
  { id: 2, name: 'Electrical', color: '#f59e0b', jobs: 189 },
  { id: 3, name: 'Appliance Repair', color: '#6366f1', jobs: 156 },
  { id: 4, name: 'Carpentry', color: '#ec4899', jobs: 98 },
  { id: 5, name: 'Painting', color: '#8b5cf6', jobs: 145 },
  { id: 6, name: 'Cleaning', color: '#06b6d4', jobs: 312 },
  { id: 7, name: 'AC Repair', color: '#3b82f6', jobs: 201 },
  { id: 8, name: 'Pest Control', color: '#ef4444', jobs: 87 },
];

export const MOCK_WORKERS = [
  {
    id: 1, name: 'Rajesh Kumar', rating: 4.8, completedJobs: 342,
    skills: ['Plumbing', 'Pipe Fitting'], badges: ['KYC Verified', 'Top Rated'],
    responseSpeed: 'Usually responds in 2 min', distance: '1.2 km',
    phone: '+91 98765 43210', experience: '8 years',
  },
  {
    id: 2, name: 'Suresh Sharma', rating: 4.6, completedJobs: 218,
    skills: ['Electrical', 'Wiring'], badges: ['KYC Verified', 'Experience Badge'],
    responseSpeed: 'Usually responds in 5 min', distance: '2.4 km',
    phone: '+91 98765 43211', experience: '5 years',
  },
  {
    id: 3, name: 'Anil Verma', rating: 4.9, completedJobs: 512,
    skills: ['AC Repair', 'Appliance Repair'], badges: ['KYC Verified', 'Top Rated', 'Performance Badge'],
    responseSpeed: 'Usually responds in 1 min', distance: '0.8 km',
    phone: '+91 98765 43212', experience: '12 years',
  },
];

export const MOCK_JOBS = [
  {
    id: 1, category: 'Plumbing', description: 'Kitchen tap leaking', status: 'completed',
    worker: MOCK_WORKERS[0], price: 450, date: '2026-03-10', urgency: false,
    timeline: ['Job Posted', 'Worker Accepted', 'Worker En Route', 'Work In Progress', 'Completed'],
    currentStep: 4,
  },
  {
    id: 2, category: 'Electrical', description: 'Switch board not working', status: 'completed',
    worker: MOCK_WORKERS[1], price: 600, date: '2026-03-08', urgency: true,
    timeline: ['Job Posted', 'Worker Accepted', 'Worker En Route', 'Work In Progress', 'Completed'],
    currentStep: 4,
  },
  {
    id: 3, category: 'AC Repair', description: 'AC not cooling properly', status: 'in-progress',
    worker: MOCK_WORKERS[2], price: null, date: '2026-03-12', urgency: true,
    timeline: ['Job Posted', 'Worker Accepted', 'Worker En Route', 'Work In Progress', 'Completed'],
    currentStep: 2,
  },
];

export const MOCK_MESSAGES = [
  { id: 1, sender: 'worker', text: 'Hi! I\'ve accepted your job request.', time: '2:30 PM' },
  { id: 2, sender: 'customer', text: 'Great! How long will you take to arrive?', time: '2:31 PM' },
  { id: 3, sender: 'worker', text: 'I\'ll be there in about 15 minutes. Please keep the area accessible.', time: '2:32 PM' },
  { id: 4, sender: 'customer', text: 'Sure, I\'ll be waiting. The gate code is 4521.', time: '2:33 PM' },
  { id: 5, sender: 'worker', text: 'Perfect, on my way!', time: '2:34 PM' },
];

export const MOCK_FEED_JOBS = [
  { id: 1, category: 'Plumbing', urgency: 'high', postedAgo: '10m ago', description: 'Bathroom pipe burst — water leaking heavily', distance: '1.2 km', customerName: 'Priya Mehta', earning: '₹800' },
  { id: 2, category: 'Electrical', urgency: 'normal', postedAgo: '25m ago', description: 'Main switch board tripping', distance: '3.5 km', customerName: 'Sanjay Gupta', earning: '₹450' },
  { id: 3, category: 'Appliance Repair', urgency: 'high', postedAgo: '1h ago', description: 'Washing machine not draining', distance: '2.1 km', customerName: 'Anjali Shah', earning: '₹600' },
];

export const MOCK_PARTNER_STORES = [
  { id: 1, name: 'BuildMart Hardware', category: 'Plumbing & Hardware', distance: '1.2 km', discount: '15% OFF' },
  { id: 2, name: 'Electra Supply Co.', category: 'Electrical', distance: '2.5 km', discount: '10% OFF' },
  { id: 3, name: 'City Paints & Decor', category: 'Painting', distance: '3.1 km', discount: '20% OFF' },
];

export const MOCK_INSIGHTS = [
  { id: 1, type: 'opportunity', title: 'High Demand Area', description: 'Surge in AC repair requests in Sector 15. Move closer to earn up to 1.5x surge pricing.' },
  { id: 2, type: 'tip', title: 'Improve Response Rate', description: 'Replying to job requests within 2 minutes can increase your booking changes by 40%.' },
  { id: 3, type: 'bonus', title: 'Weekend Quest Active', label: 'Reward', description: 'Complete 5 more jobs this weekend to earn a guaranteed ₹500 bonus.' },
  { id: 4, type: 'warning', title: 'Ratings Alert', description: 'Your recent cancellation rate is higher than average. Consistent cancellations may affect visibility.' },
];

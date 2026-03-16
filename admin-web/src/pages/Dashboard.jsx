import React from 'react';
import { 
  Users, 
  UserPlus, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  TrendingUp 
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import StatsCard from '../components/cards/StatsCard';

const jobTrendData = [
  { name: 'Mon', jobs: 45 },
  { name: 'Tue', jobs: 52 },
  { name: 'Wed', jobs: 48 },
  { name: 'Thu', jobs: 61 },
  { name: 'Fri', jobs: 55 },
  { name: 'Sat', jobs: 72 },
  { name: 'Sun', jobs: 65 },
];

const categoryData = [
  { name: 'Plumbing', value: 400, color: '#3B82F6' },
  { name: 'Electrical', value: 300, color: '#F59E0B' },
  { name: 'AC Repair', value: 300, color: '#10B981' },
  { name: 'Cleaning', value: 200, color: '#8B5CF6' },
];

const recentActivities = [
  { id: 1, type: 'registration', user: 'Mike Ross', action: 'registered as a new worker', time: '2 mins ago', status: 'pending' },
  { id: 2, type: 'job', user: 'Job #4521', action: 'completed by Rajesh Kumar', time: '15 mins ago', status: 'success' },
  { id: 3, type: 'dispute', user: 'Alice Smith', action: 'raised a complaint for Job #4510', time: '1 hour ago', status: 'warning' },
  { id: 4, type: 'payment', user: 'Suresh Sharma', action: 'requested payout of ₹2,500', time: '3 hours ago', status: 'info' },
];

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-8 pb-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Operational Dashboard</h2>
        <p className="text-gray-500 text-sm">Real-time overview of your marketplace performance.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Active Workers" 
          value="1,284" 
          icon={Users} 
          trend="up" 
          trendValue="12" 
          color="blue"
        />
        <StatsCard 
          title="Total Customers" 
          value="8,402" 
          icon={UserCircle} 
          trend="up" 
          trendValue="8" 
          color="purple"
        />
        <StatsCard 
          title="Jobs Today" 
          value="142" 
          icon={Briefcase} 
          trend="down" 
          trendValue="3" 
          color="orange"
        />
        <StatsCard 
          title="Revenue Today" 
          value="₹45,200" 
          icon={DollarSign} 
          trend="up" 
          trendValue="15" 
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Completed Today" 
          value="98" 
          icon={CheckCircle2} 
          color="green"
        />
        <StatsCard 
          title="Avg Response Time" 
          value="4.2 mins" 
          icon={Clock} 
          color="blue"
        />
        <StatsCard 
          title="New Workers Today" 
          value="12" 
          icon={UserPlus} 
          color="indigo"
        />
        <StatsCard 
          title="Growth Rate" 
          value="24%" 
          icon={TrendingUp} 
          color="purple"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800">Daily Job Trend</h3>
            <select className="text-sm border-gray-200 rounded-lg focus:ring-blue-500">
              <Option value="7d">Last 7 Days</Option>
              <Option value="30d">Last 30 Days</Option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={jobTrendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Line type="monotone" dataKey="jobs" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-6">Category Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {categoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600 font-medium">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-gray-800">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Table (List) */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">Recent Activity</h3>
          <button className="text-sm text-blue-600 font-semibold hover:underline">View All</button>
        </div>
        <div className="divide-y divide-gray-50">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center
                ${activity.status === 'pending' ? 'bg-amber-50 text-amber-600' : 
                  activity.status === 'success' ? 'bg-green-50 text-green-600' : 
                  activity.status === 'warning' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}
              `}>
                {activity.type === 'registration' ? <UserPlus size={18} /> : 
                 activity.type === 'job' ? <CheckCircle2 size={18} /> : 
                 activity.type === 'dispute' ? <AlertCircle size={18} /> : <DollarSign size={18} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">{activity.user}</p>
                <p className="text-xs text-gray-500">{activity.action}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Helper components missing imports fix
function UserCircle(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
    </svg>
  );
}

function AlertCircle(props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

// Small hack to use lower case Option while writing JSX
const Option = ({ children, value }) => <option value={value}>{children}</option>;

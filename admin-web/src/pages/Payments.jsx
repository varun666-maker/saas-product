import React, { useEffect, useMemo, useState } from 'react';
import { DollarSign, Wallet, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../components/Badge';
import api from '../services/api';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPayments = async () => {
      try {
        const response = await api.get('/admin/payments');
        setPayments(response.payments || []);
        setWallets(response.wallets || []);
      } catch (error) {
        console.error('Error fetching admin payments:', error);
        toast.error(error.response?.data?.message || 'Unable to load payment records');
      } finally {
        setIsLoading(false);
      }
    };
    loadPayments();
  }, []);

  const filteredPayments = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return payments.filter((payment) =>
      [payment.job?.id, payment.job?.categoryName, payment.job?.worker?.name, payment.transactionId, payment.method, payment.status]
        .some((value) => String(value || '').toLowerCase().includes(query))
    );
  }, [payments, searchQuery]);

  const collected = payments.filter((payment) => payment.status === 'COMPLETED').reduce((sum, payment) => sum + payment.amount, 0);
  const pending = payments.filter((payment) => payment.status === 'PENDING').length;
  const walletBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Payments & Wallet Ledger</h2>
        <p className="text-gray-500 text-sm">Payment records and current worker wallet balances.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard title="Completed Payments" value={formatCurrency(collected)} icon={DollarSign} />
        <SummaryCard title="Pending Payments" value={pending.toLocaleString()} icon={Wallet} />
        <SummaryCard title="Worker Wallet Balances" value={formatCurrency(walletBalance)} icon={Wallet} />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
        <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <h3 className="font-bold text-gray-800 w-full sm:w-auto">Payment History</h3>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search worker, job or transaction..."
              className="w-full pl-9 pr-4 py-2 bg-blue-50/30 border border-blue-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Date', 'Worker', 'Job', 'Method', 'Transaction', 'Amount', 'Status'].map((heading) => (
                  <th key={heading} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr><td colSpan="7" className="text-center py-12 text-gray-400">Loading payment records…</td></tr>
              ) : filteredPayments.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-12 text-gray-400">No payment records found.</td></tr>
              ) : filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4 text-xs text-gray-600 whitespace-nowrap">{new Date(payment.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{payment.job?.worker?.name || '—'}</td>
                  <td className="px-6 py-4"><span className="text-xs font-bold text-blue-600">{payment.job?.categoryName || 'Job'} · {payment.job?.id?.slice(-6)}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-600">{payment.method}</td>
                  <td className="px-6 py-4 text-xs font-mono text-gray-500">{payment.transactionId || payment.gatewayOrderId || '—'}</td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">{formatCurrency(payment.amount)}</td>
                  <td className="px-6 py-4"><Badge variant={payment.status === 'COMPLETED' ? 'success' : payment.status === 'FAILED' ? 'danger' : 'warning'}>{payment.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon }) {
  const iconElement = React.createElement(Icon, { size: 24 });
  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 flex items-center justify-between shadow-sm">
      <div><p className="text-xs text-gray-500 font-black uppercase tracking-widest mb-1">{title}</p><h4 className="text-2xl font-black text-blue-600">{value}</h4></div>
      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">{iconElement}</div>
    </div>
  );
}

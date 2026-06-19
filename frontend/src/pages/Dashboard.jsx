  import React from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  FileText, 
  IndianRupee, 
  Wallet, 
  TrendingUp,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [recentInvoices, setRecentInvoices] = React.useState([]);
  const [stats, setStats] = React.useState({
    invoicesCount: 0,
    totalRevenue: 0,
    totalExpenses: 0
  });
  const [revenueData, setRevenueData] = React.useState([]);
  const [expenseCategoryData, setExpenseCategoryData] = React.useState([]);

  React.useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await axios.get('/api/v1/invoices', { withCredentials: true });
        const data = response.data.data;
        setRecentInvoices(data.slice(0, 5));
        
        // 1. Calculate Stats
        const revenue = data
          .filter(inv => (inv.type || 'Income') === 'Income')
          .reduce((acc, inv) => acc + (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0), 0);
        
        const expenses = data
          .filter(inv => inv.type === 'Expense' || inv.type === 'Scanned')
          .reduce((acc, inv) => acc + (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0), 0);

        setStats({
          invoicesCount: data.length,
          totalRevenue: revenue,
          totalExpenses: expenses
        });

        // 2. Generate Revenue Trend (Last 6 Months)
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyRevenue = {};
        
        data.filter(inv => (inv.type || 'Income') === 'Income').forEach(inv => {
          const date = new Date(inv.createdAt || inv.date || Date.now());
          const month = monthNames[date.getMonth()];
          const amt = (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0);
          monthlyRevenue[month] = (monthlyRevenue[month] || 0) + amt;
        });

        const revTrend = Object.keys(monthlyRevenue).map(month => ({
          month,
          revenue: monthlyRevenue[month]
        }));
        setRevenueData(revTrend);

        // 3. Generate Expense Breakdown (By Vendor)
        const vendorExpenses = {};
        const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
        
        data.filter(inv => inv.type === 'Expense' || inv.type === 'Scanned').forEach(inv => {
          const vendor = inv.vendor?.name || inv.vendor || 'Other';
          const amt = (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0);
          vendorExpenses[vendor] = (vendorExpenses[vendor] || 0) + amt;
        });

        const expBreakdown = Object.keys(vendorExpenses).map((vendor, idx) => ({
          name: vendor,
          value: vendorExpenses[vendor],
          color: colors[idx % colors.length]
        }));
        setExpenseCategoryData(expBreakdown);

      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      }
    };
    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, subValue, icon: Icon, colorClass }) => (
    <div className="card p-6 flex items-center gap-6">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colorClass}`}>
        <Icon size={28} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        <p className="text-xs font-bold text-slate-400 mt-1.5 flex items-center gap-1">
          {subValue}
        </p>
      </div>
    </div>
  );

  const renderEmptyState = (title) => (
    <div className="flex flex-col items-center justify-center h-full min-h-[200px]">
      <AlertCircle className="text-slate-200 mb-2" size={40} />
      <p className="text-sm font-bold text-slate-400 italic">No {title} data available</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Invoices" 
          value={stats.invoicesCount} 
          subValue="Total generated" 
          icon={FileText} 
          colorClass="bg-emerald-50 text-emerald-600" 
        />
        <StatCard 
          title="Total Revenue" 
          value={`₹ ${stats.totalRevenue.toLocaleString()}`} 
          subValue="Gross earnings" 
          icon={IndianRupee} 
          colorClass="bg-purple-50 text-purple-600" 
        />
        <StatCard 
          title="Expenses" 
          value={`₹ ${stats.totalExpenses.toLocaleString()}`} 
          subValue="Monthly spend" 
          icon={Wallet} 
          colorClass="bg-orange-50 text-orange-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <div className="card p-6 flex flex-col h-[450px]">
          <h3 className="font-bold text-slate-900 text-lg mb-8">Monthly Revenue Overview</h3>
          <div className="h-[300px] mt-4">
            {revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#4F46E5" fill="#EEF2FF" />
                </AreaChart>
              </ResponsiveContainer>
            ) : renderEmptyState("revenue")}
          </div>
        </div>

        {/* Expenses Pie Chart */}
        <div className="card p-6 flex flex-col h-[450px]">
          <h3 className="font-bold text-slate-900 text-lg mb-8">Expenses by Category</h3>
          <div className="h-[300px]">
            {expenseCategoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseCategoryData} dataKey="value" innerRadius={65} outerRadius={100}>
                    {expenseCategoryData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : renderEmptyState("expense")}
          </div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="card p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-slate-900 text-lg">Recent Invoice Activity</h3>
          <button onClick={() => navigate('/invoices')} className="text-indigo-600 text-xs font-bold hover:underline">View All History</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-3 px-4">Billing Email</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentInvoices.length > 0 ? (
                recentInvoices.map((inv, idx) => (
                  <tr key={inv._id || inv.id || idx} className="group hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 text-xs font-bold text-slate-500">{inv._id || inv.id}</td>
                    <td className="py-4 px-4 text-xs font-medium text-slate-600">{inv.user || inv.email || 'N/A'}</td>
                    <td className="py-4 px-4 text-xs font-bold text-slate-900">₹ {inv.totalAmount || inv.amount}</td>
                    <td className="py-4 px-4 text-xs text-slate-500">{inv.date ? new Date(inv.date).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-10 text-center text-xs text-slate-400 italic">No recent activity found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

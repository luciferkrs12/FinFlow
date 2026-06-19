import React from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { Calendar, Download, TrendingUp, TrendingDown, Wallet, Receipt, AlertCircle } from 'lucide-react';

const Analytics = () => {
  const [invoices, setInvoices] = React.useState([]);
  const [timeRange, setTimeRange] = React.useState('All Time');

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/v1/invoices');
        const allInvoices = response.data.data;
        setInvoices(allInvoices);
      } catch (err) {
        console.error('Failed to fetch analytics data:', err);
      }
    };
    fetchData();
  }, []);

  const filteredInvoices = React.useMemo(() => {
    if (timeRange === 'All Time') return invoices;
    const now = new Date();
    const rangeInDays = timeRange === 'This Week' ? 7 : 30;
    const cutoff = new Date(now.setDate(now.getDate() - rangeInDays));
    return invoices.filter(inv => new Date(inv.date || inv.createdAt) >= cutoff);
  }, [invoices, timeRange]);

  const expenses = React.useMemo(() => 
    filteredInvoices.filter(inv => inv.type === 'Expense' || inv.type === 'Scanned'), 
  [filteredInvoices]);

  const handleExportCSV = () => {
    if (expenses.length === 0) return alert('No data to export');
    const headers = ['Vendor', 'Amount', 'Date', 'Type'];
    const rows = expenses.map(inv => [
      `"${inv.vendor?.name || inv.vendor || 'N/A'}"`,
      (inv.totalAmount || inv.amount || "0").toString().replace(/,/g, ''),
      inv.date ? new Date(inv.date).toLocaleDateString() : 'N/A',
      inv.type === 'Scanned' ? 'Expense' : (inv.type || 'Expense')
    ]);
    const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `expense_report_${timeRange.toLowerCase().replace(' ', '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trends calculation
  const trendsData = React.useMemo(() => {
    const groups = expenses.reduce((acc, inv) => {
      const date = inv.date ? new Date(inv.date).toLocaleDateString() : 'N/A';
      const amt = (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0);
      acc[date] = (acc[date] || 0) + amt;
      return acc;
    }, {});
    return Object.entries(groups).map(([day, amount]) => ({ day, amount })).slice(-7);
  }, [expenses]);

  const totalSpend = expenses.reduce((acc, inv) => 
    acc + (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0), 
  0);

  const categoryData = React.useMemo(() => {
    const categories = expenses.reduce((acc, inv) => {
      const cat = inv.category || 'Other';
      const amt = (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0);
      acc[cat] = (acc[cat] || 0) + amt;
      return acc;
    }, {});

    const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    return Object.entries(categories).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length]
    })).filter(c => c.value > 0);
  }, [expenses]);

  const recentExpenses = expenses.slice(0, 5);

  const renderEmptyState = (title) => (
    <div className="flex flex-col items-center justify-center h-[250px] bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
      <AlertCircle className="text-slate-300 mb-2" size={32} />
      <p className="text-sm font-bold text-slate-900">No {title} data</p>
      <p className="text-xs text-slate-400 font-medium">Data will appear once you add expenses.</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="section-title">Expense Analytics</h2>
          <p className="section-subtitle">Comprehensive breakdown of your spending patterns.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <select 
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 px-4 pr-8 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all cursor-pointer shadow-sm"
            >
              <option>All Time</option>
              <option>This Week</option>
              <option>This Month</option>
            </select>
            <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all active:scale-95"
          >
            <Download size={18} /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card p-6">
          <h3 className="font-bold text-slate-900 mb-8 flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-600" /> Daily Spending Trend
          </h3>
          {trendsData.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="amount" stroke="#4F46E5" fill="#EEF2FF" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : renderEmptyState("trend")}
        </div>

        <div className="card p-6">
          <h3 className="font-bold text-slate-900 mb-8">Category Wise Spend</h3>
          {categoryData.length > 0 ? (
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={80}>
                    {categoryData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : renderEmptyState("category")}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {[
          { label: "Total Spend", value: `₹ ${totalSpend.toLocaleString()}`, icon: <Wallet />, color: "text-indigo-600" },
          { label: "Daily Average", value: `₹ ${trendsData.length > 0 ? (totalSpend / trendsData.length).toFixed(0) : 0}`, icon: <TrendingDown />, color: "text-rose-600" },
        ].map((stat, i) => (
          <div key={i} className="card p-6">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">{stat.label}</p>
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center ${stat.color}`}>
                {React.cloneElement(stat.icon, { size: 16 })}
              </div>
              <h3 className="text-xl font-bold text-slate-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="font-bold text-slate-900 mb-8">Recent Expenses</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentExpenses.length > 0 ? (
                recentExpenses.map((inv, idx) => (
                  <tr key={inv._id || inv.id || idx} className="group hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 text-xs font-bold text-slate-700">{inv.vendor?.name || inv.vendor}</td>
                    <td className="py-4 px-4 text-xs font-bold text-slate-900">₹ {(inv.totalAmount || inv.amount || 0).toLocaleString()}</td>
                    <td className="py-4 px-4 text-xs text-slate-500">{inv.date ? new Date(inv.date).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="py-10 text-center text-xs text-slate-400 italic">No recent expenses found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

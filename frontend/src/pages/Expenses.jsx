import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Wallet, Search, Filter, Plus, TrendingDown, ArrowUpRight, ArrowDownRight, Edit2, Check, X } from 'lucide-react';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [budget, setBudget] = useState(() => {
    return parseInt(localStorage.getItem('monthlyBudget')) || 50000;
  });
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget);

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await axios.get('/api/v1/invoices');
        const data = response.data.data;
        setExpenses(data.filter(inv => inv.type === 'Expense'));
      } catch (err) {
        console.error('Failed to fetch expenses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchExpenses();
  }, []);

  const totalSpent = expenses.reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0);
  const remaining = budget - totalSpent;
  const spendPercentage = Math.min((totalSpent / budget) * 100, 100);

  const handleSaveBudget = () => {
    setBudget(tempBudget);
    localStorage.setItem('monthlyBudget', tempBudget.toString());
    setIsEditingBudget(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="section-title">Expenses Manager</h2>
          <p className="section-subtitle">Track and categorize your business spending.</p>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all">
          <Plus size={18} /> Add Expense
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 border-l-4 border-l-indigo-500 group relative">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Monthly Budget</p>
          <div className="mt-2 flex items-end gap-2">
            {isEditingBudget ? (
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  value={tempBudget}
                  onChange={(e) => setTempBudget(parseInt(e.target.value) || 0)}
                  className="bg-white border border-indigo-200 rounded-lg px-2 py-1 text-lg font-bold text-slate-900 outline-none w-32 focus:ring-2 focus:ring-indigo-500/20"
                  autoFocus
                />
                <button onClick={handleSaveBudget} className="p-1 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-all">
                  <Check size={16} />
                </button>
                <button onClick={() => setIsEditingBudget(false)} className="p-1 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300 transition-all">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-3xl font-bold text-slate-900">₹{budget.toLocaleString()}</h3>
                <span className="text-xs font-bold text-slate-400 pb-1">/ Month</span>
                <button 
                  onClick={() => { setIsEditingBudget(true); setTempBudget(budget); }}
                  className="absolute top-6 right-6 p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                >
                  <Edit2 size={16} />
                </button>
              </>
            )}
          </div>
          <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${spendPercentage > 90 ? 'bg-rose-500' : spendPercentage > 70 ? 'bg-amber-500' : 'bg-indigo-600'}`}
              style={{ width: `${spendPercentage}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-tight">
            {spendPercentage.toFixed(1)}% of budget used
          </p>
        </div>

        <div className="card p-6 border-l-4 border-l-emerald-500">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Spent</p>
          <div className="mt-2 flex items-center justify-between">
            <h3 className="text-3xl font-bold text-slate-900">₹{totalSpent.toLocaleString()}</h3>
          </div>
        </div>

        <div className="card p-6 border-l-4 border-l-rose-500">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Remaining Balance</p>
          <div className="mt-2 flex items-center justify-between">
            <h3 className={`text-3xl font-bold ${remaining < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              ₹{remaining.toLocaleString()}
            </h3>
            <div className={`flex items-center gap-1 font-bold text-xs px-2 py-1 rounded-lg ${remaining < 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
              {remaining < 0 ? 'Over Budget' : 'On Track'}
            </div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-wrap gap-4 justify-between items-center bg-slate-50/50">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Search expenses..." 
              className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-10 pr-4 text-sm outline-none shadow-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <select className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none shadow-sm font-medium">
              <option>All Categories</option>
              <option>Travel</option>
              <option>Food</option>
              <option>Office</option>
              <option>Bills</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-sm">
              <Filter size={16} /> Filter
            </button>
          </div>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
            <tr>
              <th className="py-4 px-6">Description</th>
              <th className="py-4 px-6">Category</th>
              <th className="py-4 px-6 text-center">Date</th>
              <th className="py-4 px-6 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.length > 0 ? (
              expenses.map((exp, idx) => (
                <tr key={exp._id || idx} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-6 font-bold text-slate-700">{exp.vendor?.name || exp.vendor || 'N/A'}</td>
                  <td className="py-4 px-6">
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full uppercase tracking-tight">
                      {exp.type || 'Expense'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-500 font-medium text-center">
                    {exp.date ? new Date(exp.date).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-4 px-6 text-right font-extrabold text-slate-900">
                    ₹{(exp.totalAmount || 0).toLocaleString()}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="py-20 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                      <Wallet size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">No expenses yet</p>
                      <p className="text-xs text-slate-400 font-medium">Click "Add Expense" to start tracking your spend.</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Expenses;

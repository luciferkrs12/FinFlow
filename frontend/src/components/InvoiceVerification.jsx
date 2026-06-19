import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, X, Edit3 } from 'lucide-react';
import axios from 'axios';
import Toast from './Toast';

const InvoiceVerification = ({ data, tempFilePath, onComplete, onCancel }) => {
  const [formData, setFormData] = useState({ ...data, type: data.type || 'Expense' });
  const [saving, setSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.post('/api/v1/invoices/confirm', {
        ...formData,
        tempFilePath
      }, { withCredentials: true });
      setShowToast(true);
      setTimeout(() => onComplete(formData), 1500); // Wait for toast to be seen
    } catch (err) {
      console.error(err);
      alert('Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-8 max-w-4xl mx-auto"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold gradient-text">Verify Extracted Data</h2>
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-700">
          <X size={24} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1">Vendor Name</label>
            <input
              type="text"
              name="vendorName"
              value={formData.vendorName || ''}
              onChange={handleChange}
              className="glass-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1">Date</label>
            <input
              type="text"
              name="date"
              value={formData.date || ''}
              onChange={handleChange}
              className="glass-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1">Category</label>
            <select
              name="category"
              value={formData.category || 'Other'}
              onChange={handleChange}
              className="glass-input w-full bg-white/50"
            >
              <option value="Utilities">Utilities</option>
              <option value="Rent">Rent</option>
              <option value="Supplies">Supplies</option>
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Bills">Bills</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1">Total Amount</label>
            <input
              type="number"
              name="totalAmount"
              value={formData.totalAmount || 0}
              onChange={handleChange}
              className="glass-input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500 mb-1">Transaction Type</label>
            <div className="flex gap-3 mt-2">
              {['Income', 'Expense'].map(type => (
                <button
                  key={type}
                  onClick={() => setFormData(prev => ({ ...prev, type }))}
                  className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all border ${
                    formData.type === type 
                    ? 'bg-indigo-600 text-white border-indigo-600' 
                    : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Edit3 size={18} /> Items
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="py-2 px-4">Description</th>
                <th className="py-2 px-4">Qty</th>
                <th className="py-2 px-4">Price</th>
                <th className="py-2 px-4">Total</th>
              </tr>
            </thead>
            <tbody>
              {formData.items?.map((item, index) => (
                <tr key={index} className="border-b border-slate-100 dark:border-slate-800/50">
                  <td className="py-2 px-4">{item.description}</td>
                  <td className="py-2 px-4">{item.quantity}</td>
                  <td className="py-2 px-4">₹{item.price}</td>
                  <td className="py-2 px-4">₹{item.total || (item.quantity * item.price).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex gap-4 mt-8">
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex-1 flex justify-center items-center gap-2"
        >
          {saving ? 'Saving...' : <><Save size={18} /> Confirm & Save</>}
        </button>
        <button
          onClick={onCancel}
          className="px-6 py-2 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
        >
          Cancel
        </button>
      </div>

      <AnimatePresence>
        {showToast && (
          <Toast 
            message="Invoice saved successfully!" 
            onClose={() => setShowToast(false)} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default InvoiceVerification;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Download, Send, Printer, FileText, Trash2, Image as ImageIcon, History } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const InvoiceGenerator = () => {
  // Shop Details
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [bankDetails, setBankDetails] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  // Invoice Details
  const [invoiceNumber, setInvoiceNumber] = useState(() => {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomNum = Math.floor(100 + Math.random() * 900);
    return `INV-${dateStr}-${randomNum}`;
  });
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)); // Default to 30 days later
  const [paymentMethod, setPaymentMethod] = useState('Online Payment');
  const [invoiceType, setInvoiceType] = useState('Income');

  // Customer Details
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerContact, setCustomerContact] = useState('');

  // Items
  const [items, setItems] = useState([{ name: '', qty: 1, price: 0, total: 0 }]);
  const [taxRate, setTaxRate] = useState(0);

  const location = useLocation();
  const editData = location.state?.editInvoice;

  useEffect(() => {
    if (editData) {
      setInvoiceNumber(editData._id || editData.id || `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`);
      setShopName(editData.vendor?.name || editData.vendorName || editData.vendor || '');
      setCustomerName(editData.user?.name || editData.user || '');
      setInvoiceType(editData.type || 'Income');
      setDate(editData.date?.split('T')[0] || new Date().toISOString().slice(0, 10));
      
      if (editData.items && editData.items.length > 0) {
        setItems(editData.items.map(item => ({
          name: item.description || item.name || 'Item',
          qty: item.quantity || item.qty || 1,
          price: item.price || 0,
          total: (item.quantity || item.qty || 1) * (item.price || 0)
        })));
      } else {
        const rawAmount = editData.amount || editData.totalAmount || "0";
        const cleanAmount = rawAmount.toString().replace(/,/g, '');
        setItems([{ name: 'Invoice Service', qty: 1, price: Number(cleanAmount), total: Number(cleanAmount) }]);
      }
      
      if (editData.tax) setTaxRate(editData.tax);
    }
  }, [editData]);


  const handleAddItem = () => {
    setItems([...items, { name: '', qty: 1, price: 0, total: 0 }]);
  };

  const handleRemoveItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    if (field === 'qty' || field === 'price') {
      // Allow only numbers and decimal point
      const sanitizedValue = value.replace(/[^0-9.]/g, '');
      newItems[index][field] = sanitizedValue;
    } else {
      newItems[index][field] = value;
    }
    setItems(newItems);
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + (Number(item.qty) * Number(item.price) || 0), 0);
  };

  const calculateTax = () => {
    return (calculateSubtotal() * Number(taxRate)) / 100;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handleSendInvoice = async () => {
    try {
      const payload = {
        vendorName: shopName || 'My Shop',
        date: date,
        items: items.map(item => ({
          description: item.name,
          quantity: Number(item.qty),
          price: Number(item.price),
          total: Number(item.qty) * Number(item.price)
        })),
        taxAmount: calculateTax(),
        totalAmount: calculateTotal(),
        type: invoiceType
      };

      await axios.post('/api/v1/invoices/confirm', payload, { withCredentials: true });
      alert(`Invoice generated and saved to history!`);
      
      // Generate a new ID for the NEXT invoice
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(100 + Math.random() * 900);
      setInvoiceNumber(`INV-${dateStr}-${randomNum}`);
      
      // Reset customer and items
      setCustomerName('');
      setCustomerAddress('');
      setCustomerContact('');
      setItems([{ name: '', qty: 1, price: 0, total: 0 }]);
    } catch (err) {
      console.error('Failed to save invoice:', err);
      alert('Failed to save invoice to database');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-20 invoice-container">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .invoice-container, .invoice-container * {
            visibility: visible;
          }
          .invoice-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          .card {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin-bottom: 2rem !important;
          }
          input, textarea {
            border: none !important;
            padding: 0 !important;
            background: transparent !important;
            font-weight: bold !important;
          }
          .grid {
            display: grid !important;
          }
          h2, p.text-sm {
            display: none !important;
          }
        }
      `}</style>
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Edit Invoice</h2>
          <p className="text-sm text-slate-500 mt-1">Customize your invoice template and details.</p>
        </div>
        <div className="flex gap-3 no-print">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
          >
            <Printer size={18} /> Print
          </button>
          <button 
            onClick={handleSendInvoice}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all"
          >
            <History size={18} /> Save History
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Shop Details Section */}
        <div className="card p-8 space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">Shop Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Shop Name</label>
              <input 
                type="text" 
                placeholder="Enter shop name" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Address</label>
              <textarea 
                placeholder="Enter shop address" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm h-24 resize-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Contact Info</label>
              <input 
                type="text" 
                placeholder="Phone, Email, Website" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Bank Name & Branch</label>
              <textarea 
                placeholder="Enter bank name and branch" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm h-24 resize-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={bankDetails}
                onChange={(e) => setBankDetails(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">ACC/NO</label>
                <input 
                  type="text" 
                  placeholder="Account number" 
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">IFSC CODE</label>
                <input 
                  type="text" 
                  placeholder="IFSC code" 
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Details Section */}
        <div className="card p-8 space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">Invoice Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Invoice Number</label>
              <input 
                type="text" 
                className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-indigo-600 outline-none cursor-not-allowed"
                value={invoiceNumber}
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Date</label>
              <input 
                type="date" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Due Date</label>
              <input 
                type="date" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-100">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">Invoice Type</label>
              <div className="flex p-1 bg-slate-100 rounded-xl w-full">
                <button 
                  onClick={() => setInvoiceType('Income')}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${invoiceType === 'Income' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Income
                </button>
                <button 
                  onClick={() => setInvoiceType('Expense')}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${invoiceType === 'Expense' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Expense
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">Payment Method</label>
              <div className="flex p-1 bg-slate-100 rounded-xl w-full">
                <button 
                  onClick={() => setPaymentMethod('Cash')}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${paymentMethod === 'Cash' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Cash
                </button>
                <button 
                  onClick={() => setPaymentMethod('Online Payment')}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all ${paymentMethod === 'Online Payment' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  Online Payment
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Details Section */}
        <div className="card p-8 space-y-6">
          <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">Customer Details</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Customer Name</label>
              <input 
                type="text" 
                placeholder="Enter customer name" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Customer Address</label>
              <textarea 
                placeholder="Enter customer address" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm h-24 resize-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Customer Contact</label>
              <input 
                type="text" 
                placeholder="Phone, Email" 
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                value={customerContact}
                onChange={(e) => setCustomerContact(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="card p-8 space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-900">Items</h3>
            <button 
              onClick={handleAddItem}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all"
            >
              <Plus size={18} /> Add Item
            </button>
          </div>
          <div className="space-y-4">
            {items.map((item, index) => (
              <div key={index} className="flex flex-wrap md:flex-nowrap gap-4 items-end bg-slate-50/30 p-4 rounded-2xl border border-slate-100">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Item Name</label>
                  <input 
                    type="text" 
                    placeholder="Item description" 
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 outline-none"
                    value={item.name}
                    onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                  />
                </div>
                <div className="w-24">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Qty</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 outline-none"
                    value={item.qty}
                    onChange={(e) => handleItemChange(index, 'qty', e.target.value)}
                  />
                </div>
                <div className="w-32">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Price</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 outline-none"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                  />
                </div>
                <div className="w-32">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Total</label>
                  <div className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700">
                    {(Number(item.qty) * Number(item.price) || 0).toFixed(2)}
                  </div>
                </div>
                <button 
                  onClick={() => handleRemoveItem(index)}
                  className="p-2.5 text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tax Rate (%)</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value.replace(/[^0-9.]/g, ''))}
                />
              </div>
              <div className="bg-slate-50 rounded-2xl p-6 space-y-4 h-fit">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="font-bold text-slate-900">₹ {calculateSubtotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">Tax ({taxRate}%)</span>
                  <span className="font-bold text-slate-900">₹ {calculateTax().toLocaleString()}</span>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">Total Amount</span>
                  <span className="text-2xl font-black text-indigo-600">₹ {calculateTotal().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;

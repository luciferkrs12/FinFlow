import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Eye, 
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowUpRight,
  Edit,
  Trash2,
  X,
  Printer,
  Hash
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType } from 'docx';
import { saveAs } from 'file-saver';
import axios from 'axios';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <div className="card p-6 flex items-center justify-between">
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</p>
        <h3 className="text-xl font-bold text-slate-900 mt-0.5">{value}</h3>
      </div>
    </div>
    {trend && (
      <div className="text-right">
        <span className="text-emerald-500 text-xs font-bold flex items-center gap-0.5">
          <ArrowUpRight size={14} /> {trend}
        </span>
        <p className="text-[10px] text-slate-400 mt-1 font-medium">vs last month</p>
      </div>
    )}
  </div>
);

const Invoices = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filterRef = React.useRef(null);
  const exportRef = React.useRef(null);
  const menuRef = React.useRef(null);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowMoreFilters(false);
      }
      if (exportRef.current && !exportRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredInvoices = (invoices || []).filter(inv => {
    const vendorName = inv.vendor?.name || inv.vendor || '';
    const invoiceId = inv._id || inv.id || '';
    const matchesSearch = vendorName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        (inv.user && inv.user.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = typeFilter === 'All Types' || inv.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await axios.delete(`/api/v1/invoices/${id}`, { withCredentials: true });
        const updatedInvoices = invoices.filter(inv => (inv._id || inv.id) !== id);
        setInvoices(updatedInvoices);
        setActiveMenuId(null);
      } catch (err) {
        console.error(err);
        alert('Failed to delete invoice');
      }
    }
  };

  const handleEdit = (invoice) => {
    navigate('/generate', { state: { editInvoice: invoice } });
    setActiveMenuId(null);
  };

  const handleExport = (format) => {
    const filename = `invoices_export_${new Date().toLocaleDateString().replace(/\//g, '-')}`;
    const headers = ["Invoice ID", "Vendor", "User", "Date", "Amount", "Type"];
    const rows = filteredInvoices.map(inv => [
      inv._id || inv.id,
      inv.vendor?.name || inv.vendor,
      inv.user,
      inv.date,
      (inv.totalAmount || inv.amount || "0").toString().replace(/,/g, ''),
      inv.type
    ]);

    if (format === 'PDF') {
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("Invoices Report", 14, 20);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
      
      autoTable(doc, {
        head: [headers],
        body: rows,
        startY: 40,
        styles: { fontSize: 9, cellPadding: 3 },
        headStyles: { fillStyle: 'fill', fillColor: [79, 70, 229], textColor: 255 },
        alternateRowStyles: { fillColor: [245, 247, 250] },
      });
      
      doc.save(`${filename}.pdf`);
    } else if (format === 'Excel') {
      const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");
      XLSX.writeFile(workbook, `${filename}.xlsx`);
    } else if (format === 'Word') {
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({ text: "Invoices Export Report", heading: "Heading1" }),
            new Paragraph({ text: `Generated on: ${new Date().toLocaleDateString()}`, spacing: { after: 200 } }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: headers.map(h => new TableCell({
                    children: [new Paragraph({ text: h, style: "strong" })],
                    shading: { fill: "4F46E5", color: "FFFFFF" }
                  }))
                }),
                ...rows.map(row => new TableRow({
                  children: row.map(cell => new TableCell({
                    children: [new Paragraph(cell.toString())]
                  }))
                }))
              ]
            })
          ],
        }],
      });
      Packer.toBlob(doc).then(blob => saveAs(blob, `${filename}.docx`));
    } else {
      const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      saveAs(blob, `${filename}.csv`);
    }
    setShowExportMenu(false);
  };

  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + itemsPerPage);

  React.useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const response = await axios.get('/api/v1/invoices', { withCredentials: true });
        setInvoices(response.data.data);
      } catch (err) {
        console.error('Failed to fetch invoices:', err);
      }
    };
    fetchInvoices();
  }, []);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, typeFilter]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-10">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-bill-modal, #invoice-bill-modal * {
            visibility: visible;
          }
          #invoice-bill-modal {
            position: fixed;
            left: 0;
            top: 0;
            width: 100vw;
            height: 100vh;
            margin: 0;
            padding: 20mm !important;
            background: white !important;
            z-index: 9999;
          }
          .no-print {
            display: none !important;
          }
          .card {
            border: none !important;
            box-shadow: none !important;
          }
          /* Ensure table text is black for printing */
          #invoice-bill-modal .bg-slate-900 {
            background-color: #f8fafc !important;
            color: #000 !important;
            border: 1px solid #e2e8f0 !important;
          }
          #invoice-bill-modal .text-white {
            color: #000 !important;
          }
          #invoice-bill-modal .divide-white\\/5 {
            divide-color: #e2e8f0 !important;
          }
        }
      `}</style>
      {/* View Invoice Modal - FULL BILL VIEW */}
      {viewInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div id="invoice-bill-modal" className="bg-white rounded-[32px] w-full max-w-3xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header / Actions */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10 no-print">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Invoice Bill</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {viewInvoice.invoiceNumber || viewInvoice._id || viewInvoice.id}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={handlePrint} className="p-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <Printer size={20} />
                </button>
                <button onClick={() => setViewInvoice(null)} className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Bill Content */}
            <div className="p-10 space-y-10 overflow-y-auto flex-1 bill-content bg-white" id="invoice-bill">
              <div className="flex justify-between items-start">
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-2">From</p>
                    <h4 className="text-xl font-bold text-slate-900">{viewInvoice.vendor?.name || viewInvoice.vendor || 'Unknown Vendor'}</h4>
                    <p className="text-sm text-slate-500 font-medium max-w-xs mt-1">{viewInvoice.vendor?.address || 'Service Provider'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-2">To</p>
                    <h4 className="text-lg font-bold text-slate-900">{viewInvoice.user}</h4>
                    <p className="text-sm text-slate-500 font-medium">Customer Billing Address</p>
                  </div>
                </div>
                <div className="text-right space-y-6">
                  <div>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Date Issued</p>
                    <p className="text-sm font-bold text-slate-900">{viewInvoice.date ? new Date(viewInvoice.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Total Amount</p>
                    <h2 className="text-3xl font-black text-indigo-600">₹ {viewInvoice.totalAmount || viewInvoice.amount || 0}</h2>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-4">
                <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-xl shadow-slate-200">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-white/10">
                        <th className="py-5 px-6">Description</th>
                        <th className="py-5 px-6 text-center">Qty</th>
                        <th className="py-5 px-6 text-right">Unit Price</th>
                        <th className="py-5 px-6 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="text-white divide-y divide-white/5">
                      {viewInvoice.items && viewInvoice.items.length > 0 ? (
                        viewInvoice.items.map((item, i) => (
                          <tr key={i} className="text-sm font-medium">
                            <td className="py-5 px-6">{item.description}</td>
                            <td className="py-5 px-6 text-center">{item.quantity}</td>
                            <td className="py-5 px-6 text-right">₹ {item.price}</td>
                            <td className="py-5 px-6 text-right font-bold">₹ {item.total}</td>
                          </tr>
                        ))
                      ) : (
                        <tr className="text-sm font-medium">
                          <td className="py-5 px-6">Scanned Invoice Service</td>
                          <td className="py-5 px-6 text-center">1</td>
                          <td className="py-5 px-6 text-right">₹ {viewInvoice.totalAmount || viewInvoice.amount}</td>
                          <td className="py-5 px-6 text-right font-bold">₹ {viewInvoice.totalAmount || viewInvoice.amount}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end pt-6">
                  <div className="w-64 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Subtotal</span>
                      <span className="font-bold text-slate-900">₹ {(viewInvoice.totalAmount || viewInvoice.amount || 0) - (viewInvoice.taxAmount || 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Tax Amount</span>
                      <span className="font-bold text-slate-900">₹ {viewInvoice.taxAmount || 0}</span>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                      <span className="text-base font-black text-slate-900 uppercase tracking-widest">Grand Total</span>
                      <span className="text-xl font-black text-indigo-600">₹ {viewInvoice.totalAmount || viewInvoice.amount || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-10 border-t border-slate-100 flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-4">Payment Details</p>
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <CheckCircle2 size={16} className="text-emerald-500" /> Fully Paid
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-2">Authorization</p>
                  <div className="w-32 h-1 bg-slate-100 rounded-full mb-2 ml-auto" />
                  <p className="text-xs font-bold text-slate-900 italic">Smart Invoice AI Verified</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-slate-50 flex justify-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Thank you for your business</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Invoice History</h2>
          <p className="text-sm text-slate-500 mt-1">Manage and track all generated and scanned invoices.</p>
        </div>
        <div className="flex gap-3">
          <div className="relative" ref={exportRef}>
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold transition-all rounded-xl border shadow-sm ${
                showExportMenu ? 'bg-slate-900 text-white border-slate-900' : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Download size={18} /> Export List
            </button>
            {showExportMenu && (
              <div className="absolute top-full right-0 mt-3 w-48 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                <div className="p-2">
                  {['PDF', 'Excel', 'Word'].map(fmt => (
                    <button key={fmt} onClick={() => handleExport(fmt)} className="w-full flex items-center gap-3 p-3 hover:bg-indigo-50 rounded-xl text-slate-600 hover:text-indigo-600 transition-all group text-left">
                      <FileText size={16} className="text-slate-400 group-hover:text-indigo-600" />
                      <span className="text-xs font-bold">Export as {fmt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button onClick={() => navigate('/generate')} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all">
            <Plus size={18} /> New Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Invoices" value={invoices.length} icon={FileText} color="bg-indigo-50 text-indigo-600" />
        <StatCard 
          title="Total Revenue" 
          value={`₹ ${invoices.filter(inv => (inv.type || 'Income') === 'Income').reduce((acc, inv) => acc + (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0), 0).toLocaleString()}`} 
          icon={CheckCircle2} 
          color="bg-emerald-50 text-emerald-600" 
        />
        <StatCard 
          title="Total Expenses" 
          value={`₹ ${invoices.filter(inv => inv.type === 'Expense' || inv.type === 'Scanned').reduce((acc, inv) => acc + (Number(inv.totalAmount) || Number(inv.amount?.toString().replace(/,/g, '')) || 0), 0).toLocaleString()}`} 
          icon={AlertCircle} 
          color="bg-rose-50 text-rose-600" 
        />
      </div>

      <div className="card p-4 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by ID, user or vendor..." 
            className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative" ref={filterRef}>
            <button onClick={() => setShowMoreFilters(!showMoreFilters)} className={`flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold transition-all rounded-xl border shadow-sm ${showMoreFilters ? 'bg-indigo-600 text-white' : 'text-slate-600 bg-white hover:bg-slate-50'}`}>
              <Filter size={18} /> More Filters
            </button>
            {showMoreFilters && (
              <div className="absolute top-full right-0 mt-3 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl z-50 p-6 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                <h4 className="font-bold text-slate-900 mb-4">Advanced Filters</h4>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Invoice Type</label>
                    <div className="space-y-2">
                      {['All Types', 'Income', 'Expense'].map((type) => (
                        <button key={type} onClick={() => setTypeFilter(type)} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${typeFilter === type ? 'bg-indigo-50 border-indigo-500' : 'bg-white hover:border-slate-300'}`}>
                          <span className={`text-sm font-bold ${typeFilter === type ? 'text-indigo-600' : 'text-slate-600'}`}>{type}</span>
                          {typeFilter === type && <CheckCircle2 size={14} className="text-indigo-600" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex gap-2">
                    <button onClick={() => { setTypeFilter('All Types'); setSearchTerm(''); }} className="flex-1 px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-50 rounded-lg">Reset All</button>
                    <button onClick={() => setShowMoreFilters(false)} className="flex-1 px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-lg shadow-lg">Apply Filters</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-4 px-6 rounded-tl-xl">Invoice ID</th>
                <th className="py-4 px-6">Vendor / Entity</th>
                <th className="py-4 px-6">User</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Type</th>
                <th className="py-4 px-6 text-right">Amount</th>
                <th className="py-4 px-6 rounded-tr-xl text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedInvoices.length > 0 ? (
                paginatedInvoices.map((inv, idx) => (
                  <tr key={inv._id || inv.id || idx} className="group hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6">
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                        {inv.invoiceNumber || (inv._id || inv.id || "").toString().slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">{inv.vendor?.name || inv.vendor}</td>
                    <td className="py-4 px-6 text-sm text-slate-500 font-medium">{inv.user}</td>
                    <td className="py-4 px-6 text-sm text-slate-500">
                      {inv.date ? new Date(inv.date).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${((inv.type === 'Expense' || inv.type === 'Scanned') ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500')}`}>
                        {inv.type === 'Scanned' ? 'Expense' : (inv.type || 'Income')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-slate-900">₹ {inv.totalAmount || inv.amount || 0}</td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2 relative">
                        <button 
                          onClick={() => setViewInvoice(inv)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="View Invoice"
                        >
                          <Eye size={18} />
                        </button>
                        <div className="relative" ref={activeMenuId === (inv._id || inv.id) ? menuRef : null}>
                          <button 
                            onClick={() => setActiveMenuId(activeMenuId === (inv._id || inv.id) ? null : (inv._id || inv.id))}
                            className={`p-2 rounded-lg transition-all ${activeMenuId === (inv._id || inv.id) ? 'bg-slate-900 text-white' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
                          >
                            <MoreVertical size={18} />
                          </button>
                          {activeMenuId === (inv._id || inv.id) && (
                            <div className="absolute top-full right-0 mt-2 w-36 bg-white rounded-xl shadow-xl border border-slate-100 z-50 p-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                              <button onClick={() => handleEdit(inv)} className="w-full flex items-center gap-2.5 p-2 text-xs font-bold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                                <Edit size={14} /> Edit Invoice
                              </button>
                              <button onClick={() => handleDelete(inv._id || inv.id)} className="w-full flex items-center gap-2.5 p-2 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-lg transition-all">
                                <Trash2 size={14} /> Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="8" className="py-20 text-center text-sm text-slate-400 italic">No invoices match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/30">
          <p className="text-xs font-medium text-slate-500">Showing <span className="font-bold text-slate-900">{startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredInvoices.length)}</span> of <span className="font-bold text-slate-900">{filteredInvoices.length}</span> invoices</p>
          <div className="flex gap-2">
            <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all ${currentPage === 1 ? 'text-slate-300 bg-slate-50 border-slate-100 cursor-not-allowed' : 'text-slate-600 bg-white border-slate-200 hover:bg-slate-50'}`}>Previous</button>
            <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages || totalPages === 0} className={`px-4 py-2 text-xs font-bold rounded-lg border transition-all ${currentPage === totalPages || totalPages === 0 ? 'text-slate-300 bg-slate-50 border-slate-100 cursor-not-allowed' : 'text-indigo-600 bg-white border-indigo-100 hover:bg-indigo-50'}`}>Next Page</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoices;

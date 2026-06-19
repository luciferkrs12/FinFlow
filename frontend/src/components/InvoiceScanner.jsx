import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Check, AlertCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

const InvoiceScanner = ({ onScanned }) => {
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setScanning(true);
    const formData = new FormData();
    formData.append('invoice', file);

    try {
      const response = await axios.post('/api/v1/invoices/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      });
      onScanned(response.data.data, response.data.tempFilePath);
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.includes('429') || msg.toLowerCase().includes('quota')) {
        setError('AI is busy (Rate Limit). Please wait 60 seconds and try again.');
      } else {
        setError(msg || 'Error scanning invoice');
      }
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="glass-card p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 gradient-text">Scan New Invoice</h2>
      
      <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-10 text-center">
        <input
          type="file"
          id="file-upload"
          className="hidden"
          onChange={handleFileChange}
          accept="image/*,.pdf"
        />
        <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
          <Upload className="w-12 h-12 text-darkblue dark:text-lilac mb-4" />
          <span className="text-lg font-medium">
            {file ? file.name : "Drop your invoice here or click to browse"}
          </span>
          <span className="text-sm text-slate-500 dark:text-lilac/50 mt-2">Supports JPG, PNG, PDF, WebP</span>
        </label>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg flex items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || scanning}
        className="btn-primary w-full mt-6 flex justify-center items-center gap-2"
      >
        {scanning ? (
          <>
            <Loader2 className="animate-spin" />
            Scanning with AI...
          </>
        ) : (
          <>
            <FileText size={18} />
            Start Scan
          </>
        )}
      </button>

      <AnimatePresence>
        {scanning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6 flex flex-col items-center"
          >
            <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
              <motion.div
                className="bg-darkblue dark:bg-lilac h-full"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              />
            </div>
            <p className="text-sm text-slate-500 dark:text-lilac/60 mt-2 italic">Llama 3.2 Vision is analyzing your document...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InvoiceScanner;

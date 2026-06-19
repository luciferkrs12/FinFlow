import React from 'react';
import { useNavigate } from 'react-router-dom';
import InvoiceScanner from '../components/InvoiceScanner';
import InvoiceVerification from '../components/InvoiceVerification';

const ScanInvoice = ({ scanResult, tempPath, onScanned, onComplete, onCancel }) => {
  const navigate = useNavigate();

  const handleScanComplete = (data) => {
    // Call the parent's onComplete to reset state
    onComplete();
    // Navigate to generator with the scanned data
    navigate('/generate', { state: { editInvoice: data } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="section-title">Scan Invoice</h2>
        <p className="section-subtitle">Use AI to extract data from your bills and receipts automatically.</p>
      </div>

      <div className="max-w-4xl mx-auto">
        {scanResult ? (
          <InvoiceVerification 
            data={scanResult} 
            tempFilePath={tempPath} 
            onComplete={handleScanComplete}
            onCancel={onCancel}
          />
        ) : (
          <InvoiceScanner onScanned={onScanned} />
        )}
      </div>
    </div>
  );
};

export default ScanInvoice;

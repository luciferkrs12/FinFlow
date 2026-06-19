const Invoice = require('../models/Invoice');
const { extractInvoiceData } = require('../services/aiService');
const fs = require('fs');
const mongoose = require('mongoose');
const { getLocalInvoices, saveLocalInvoice, deleteLocalInvoice } = require('../utils/localStorage');

// Helper to generate formatted invoice ID
const generateInvoiceNumber = async () => {
  try {
    const lastInvoice = await Invoice.findOne({ invoiceNumber: /^INV-/ }).sort({ createdAt: -1 });
    const year = new Date().getFullYear();
    let sequence = 1001;

    if (lastInvoice && lastInvoice.invoiceNumber) {
      const parts = lastInvoice.invoiceNumber.split('-');
      if (parts.length === 3 && parts[1] === year.toString()) {
        const lastSeq = parseInt(parts[2]);
        if (!isNaN(lastSeq)) {
          sequence = lastSeq + 1;
        }
      }
    }

    return `INV-${year}-${sequence}`;
  } catch (err) {
    console.error("ID Generation Error:", err);
    return `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`;
  }
};

// @desc    Process invoice image with AI
// @route   POST /api/v1/invoices/scan
// @access  Private (Editor, Admin)
const scanInvoice = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const extractedData = await extractInvoiceData(req.file.path, req.file.mimetype);

    const newInvoice = new Invoice({
      user: req.user?._id, // If auth is enabled
      vendor: {
        name: extractedData.vendorName,
      },
      items: extractedData.items,
      totalAmount: extractedData.totalAmount,
      tax: extractedData.taxAmount,
      date: extractedData.date,
      type: 'Expense', // Scanned bills are typically expenses
      imageUrl: req.file.path
    });

    res.status(200).json({
      success: true,
      data: extractedData,
      tempFilePath: req.file.path
    });
  } catch (error) {
    console.error("Scan Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Confirm and save invoice
// @route   POST /api/v1/invoices/confirm
// @access  Private
const saveInvoice = async (req, res) => {
  try {
    const { vendorName, date, items, taxAmount, totalAmount, tempFilePath, type, category } = req.body;

    const invoiceNumber = await generateInvoiceNumber();

    const invoiceData = {
      invoiceNumber,
      vendor: { name: vendorName },
      items,
      tax: taxAmount,
      totalAmount,
      imageUrl: tempFilePath,
      date: date || new Date(),
      type: type || 'Income',
      category: category || 'Other'
    };

    if (mongoose.connection.readyState !== 1) {
      console.warn('DB not connected, using local storage fallback');
      const saved = saveLocalInvoice(invoiceData);
      return res.status(201).json({ success: true, data: saved });
    }

    const invoice = await Invoice.create({
      ...invoiceData,
      user: req.user?._id,
    });

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    console.error("Save Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all invoices
// @route   GET /api/v1/invoices
// @access  Private
const getInvoices = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      const invoices = getLocalInvoices();
      return res.status(200).json({ success: true, data: invoices });
    }
    const invoices = await Invoice.find({}).sort({ createdAt: -1 }); // Latest first
    res.status(200).json({ success: true, data: invoices });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an invoice
// @route   DELETE /api/v1/invoices/:id
// @access  Private
const deleteInvoice = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      deleteLocalInvoice(req.params.id);
      return res.status(200).json({ success: true, data: {} });
    }
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  scanInvoice,
  saveInvoice,
  getInvoices,
  deleteInvoice
};

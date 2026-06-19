const express = require('express');
const router = express.Router();
const { scanInvoice, saveInvoice, getInvoices, deleteInvoice } = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// Public routes (Auth disabled for debugging/setup)
router.post('/scan', upload.single('invoice'), scanInvoice);
router.post('/confirm', saveInvoice);
router.get('/', getInvoices);
router.delete('/:id', deleteInvoice);

module.exports = router;

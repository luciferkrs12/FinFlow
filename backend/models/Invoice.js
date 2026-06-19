const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  invoiceNumber: String,
  vendor: {
    name: String,
    address: String,
    email: String
  },
  items: [{
    description: String,
    quantity: Number,
    price: Number,
    total: Number
  }],
  tax: Number,
  totalAmount: Number,
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ['Income', 'Expense'], default: 'Income' },
  status: { type: String, enum: ['Paid', 'Unpaid', 'Overdue'], default: 'Unpaid' },
  category: { type: String, default: 'Other' },
  dueDate: Date,
  imageUrl: String // Path to the scanned receipt in the cloud
}, { timestamps: true });

module.exports = mongoose.model('Invoice', InvoiceSchema);

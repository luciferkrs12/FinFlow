const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/invoices.json');

const getLocalInvoices = () => {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
};

const saveLocalInvoice = (invoice) => {
  const invoices = getLocalInvoices();
  const newInvoice = { ...invoice, _id: Date.now().toString(), createdAt: new Date() };
  invoices.push(newInvoice);
  fs.writeFileSync(DATA_FILE, JSON.stringify(invoices, null, 2));
  return newInvoice;
};

const deleteLocalInvoice = (id) => {
  const invoices = getLocalInvoices();
  const filtered = invoices.filter(inv => inv._id !== id);
  fs.writeFileSync(DATA_FILE, JSON.stringify(filtered, null, 2));
};

module.exports = { getLocalInvoices, saveLocalInvoice, deleteLocalInvoice };

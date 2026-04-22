const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema({
  _id: { type: Number, required: true },
  name: { type: String, required: true },
  contact: { type: String, required: true },
  email: { type: String, required: false },
  category: { type: String, required: false },
  created_at: { type: Date, default: Date.now }
}, { _id: false });

module.exports = mongoose.model("Supplier", supplierSchema);

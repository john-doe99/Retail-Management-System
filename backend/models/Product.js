const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  _id: { type: Number, required: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  cost_price: { type: Number, default: 0 },
  stock: { type: Number, required: true },
  initial_stock: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now }
}, { _id: false });

module.exports = mongoose.model("Product", productSchema);
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  _id: { type: Number, required: true },
  user_id: { type: Number, ref: "User", required: true },
  customer_name: { type: String, required: true },
  phone: { type: String, default: "" },
  total_amount: { type: Number, required: true },
  total_cost: { type: Number, default: 0 },
  total_profit: { type: Number, default: 0 },
  status: { type: String, enum: ["Pending", "Processing", "Dispatched", "Delivered", "Refunded", "Cancelled"], default: "Pending" },
  order_date: { type: Date, default: Date.now }
}, { _id: false });

module.exports = mongoose.model("Order", orderSchema);

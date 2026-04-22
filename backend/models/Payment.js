const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
    _id: { type: Number, required: true },
    order_id: { type: Number, ref: "Order", required: true },
    amount: { type: Number, required: true },
    payment_method: { type: String, required: true },
    payment_date: { type: Date, default: Date.now }
}, { _id: false });

module.exports = mongoose.model("Payment", paymentSchema);

const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    _id: { type: Number, required: true },
    order_id: { type: Number, ref: "Order", required: true },
    product_id: { type: Number, ref: "Product", required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    cost_price: { type: Number, default: 0 },
    profit: { type: Number, default: 0 }
}, { _id: false });

module.exports = mongoose.model("OrderItem", orderItemSchema);

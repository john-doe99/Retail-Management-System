const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  _id: { type: Number, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: false },
  password: { type: String, required: true },
  role: { type: String, required: true },
  salary: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now }
}, { _id: false });

module.exports = mongoose.model("User", userSchema);
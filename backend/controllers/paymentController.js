const Payment = require("../models/Payment");

exports.getPayments = async (req, res) => {
  try {
    const data = await Payment.find();
    res.json(data);
  } catch (error) {
    console.error("Error fetching payments:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.processPayment = async (req, res) => {
  try {
    const payment = new Payment(req.body);
    await payment.save();
    res.json({
      status: "SUCCESS",
      payment
    });
  } catch (error) {
    console.error("Error processing payment:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
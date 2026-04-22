const Order = require("../models/Order");
const Product = require("../models/Product");

exports.getSalesReport = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $group: { _id: null, total: { $sum: "$total_amount" } } }
    ]);

    res.json({
      totalOrders,
      totalRevenue: totalRevenue[0] ? totalRevenue[0].total : 0
    });
  } catch (error) {
    res.status(500).json({ message: "Error generating sales report" });
  }
};

exports.getInventoryReport = async (req, res) => {
  try {
    const lowStockProducts = await Product.find({ stock: { $lt: 10 } });
    const totalProducts = await Product.countDocuments();

    res.json({
      totalProducts,
      lowStockCount: lowStockProducts.length,
      lowStockProducts
    });
  } catch (error) {
    res.status(500).json({ message: "Error generating inventory report" });
  }
};
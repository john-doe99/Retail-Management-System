const Product = require("../models/Product");

exports.addProduct = async (req, res) => {
  try {
    const { name, category, price, stock, cost_price, initial_stock } = req.body;

    // Get max _id to increment (since _id is Number)
    const lastProduct = await Product.findOne().sort({ _id: -1 });
    const newId = lastProduct ? lastProduct._id + 1 : 101;

    const product = new Product({
      _id: newId,
      name,
      category,
      price: cost_price || 0, // Enforce zero-profit model: price = cost_price
      cost_price: cost_price || 0,
      stock,
      initial_stock: initial_stock !== undefined ? initial_stock : stock
    });

    await product.save();
    res.json(product);
  } catch (error) {
    console.error("Error adding product:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const data = await Product.find();
    res.json(data);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { name, category, price, stock, cost_price, initial_stock } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.name = name || product.name;
    product.category = category || product.category;
    product.cost_price = cost_price !== undefined ? cost_price : product.cost_price;
    product.price = product.cost_price; // Enforce zero-profit model: price = cost_price
    product.stock = stock !== undefined ? stock : product.stock;
    if (initial_stock !== undefined) {
      product.initial_stock = initial_stock;
    }

    await product.save();
    res.json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();
    res.json({ message: "Product deleted" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
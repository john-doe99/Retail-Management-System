const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");
const OrderItem = require("./models/OrderItem");
const Payment = require("./models/Payment");

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected for Seeding");

        await User.deleteMany({});
        await Product.deleteMany({});
        await Order.deleteMany({});
        await OrderItem.deleteMany({});
        await Payment.deleteMany({});

        console.log("Cleared existing data.");

        // Seed Users
        const salt = await bcrypt.genSalt(10);
        const users = [
            { _id: 1, name: "Aishwarya", email: "ad@gmail.com", password: await bcrypt.hash("123456", salt), role: "Admin", created_at: new Date("2026-03-01") },
            { _id: 2, name: "Joshua", email: "joshua@gmail.com", password: await bcrypt.hash("123456", salt), role: "Staff", created_at: new Date("2026-03-02") },
            { _id: 3, name: "Monalisha", email: "swain@gmail.com", password: await bcrypt.hash("123456", salt), role: "Staff", created_at: new Date("2026-03-03") },
            { _id: 4, name: "Divyani", email: "ray@gmail.com", password: await bcrypt.hash("123456", salt), role: "Staff", created_at: new Date("2026-03-17") },
            { _id: 5, name: "Guest User", email: "user@gmail.com", password: await bcrypt.hash("123456", salt), role: "User", created_at: new Date("2026-03-18") }
        ];
        await User.insertMany(users);

        // Seed Products
        const products = [
            { _id: 101, name: "Laptop", category: "Electronics", price: 50000, stock: 10, created_at: new Date("2026-03-01") },
            { _id: 102, name: "Mouse", category: "Electronics", price: 500, stock: 50, created_at: new Date("2026-03-02") },
            { _id: 103, name: "Keyboard", category: "Electronics", price: 1200, stock: 30, created_at: new Date("2026-03-02") },
            { _id: 104, name: "Headphones", category: "Electronics", price: 2000, stock: 20, created_at: new Date("2026-03-03") },
            { _id: 105, name: "T-Shirt", category: "Clothing", price: 800, stock: 40, created_at: new Date("2026-03-03") },
            { _id: 106, name: "Jeans", category: "Clothing", price: 1500, stock: 25, created_at: new Date("2026-03-04") },
            { _id: 107, name: "Notebook", category: "Stationery", price: 50, stock: 100, created_at: new Date("2026-03-04") },
            { _id: 108, name: "Pen", category: "Stationery", price: 20, stock: 200, created_at: new Date("2026-03-04") },
            { _id: 109, name: "Water Bottle", category: "Accessories", price: 300, stock: 60, created_at: new Date("2026-03-05") },
            { _id: 110, name: "Backpack", category: "Accessories", price: 1500, stock: 35, created_at: new Date("2026-03-05") },
            { _id: 111, name: "Rice", category: "Groceries", price: 60, stock: 150, created_at: new Date("2026-03-06") },
            { _id: 112, name: "Cooking Oil", category: "Groceries", price: 180, stock: 80, created_at: new Date("2026-03-06") }
        ];
        await Product.insertMany(products);

        // Seed Orders
        const orders = [
            { _id: 201, user_id: 1, customer_name: "Rohan", total_amount: 50500, order_date: new Date("2026-03-05") },
            { _id: 202, user_id: 2, customer_name: "Priya", total_amount: 1700, order_date: new Date("2026-03-06") },
            { _id: 203, user_id: 3, customer_name: "Ankit", total_amount: 2000, order_date: new Date("2026-03-07") }
        ];
        await Order.insertMany(orders);

        // Seed Order Items
        const orderItems = [
            { _id: 301, order_id: 201, product_id: 101, quantity: 1, price: 50000 },
            { _id: 302, order_id: 201, product_id: 102, quantity: 1, price: 500 },
            { _id: 303, order_id: 202, product_id: 103, quantity: 1, price: 1200 },
            { _id: 304, order_id: 202, product_id: 102, quantity: 1, price: 500 }
        ];
        await OrderItem.insertMany(orderItems);

        // Seed Payments
        const payments = [
            { _id: 401, order_id: 201, amount: 50500, payment_method: "Card", payment_date: new Date("2026-03-05") },
            { _id: 402, order_id: 202, amount: 1700, payment_method: "UPI", payment_date: new Date("2026-03-06") },
            { _id: 403, order_id: 203, amount: 2000, payment_method: "Cash", payment_date: new Date("2026-03-07") }
        ];
        await Payment.insertMany(payments);

        console.log("Database seeded successfully!");
        process.exit();
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
};

seedDatabase();

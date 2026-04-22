const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors({
    origin: ["http://localhost:3000", "http://localhost:3003"],
    credentials: true
}));

/* Routes */

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reportRoutes = require("./routes/reportRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const orderItemRoutes = require("./routes/orderItemRoutes");
const userRoutes = require("./routes/userRoutes");
const supplierRoutes = require("./routes/supplierRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/order-items", orderItemRoutes);
app.use("/api/users", userRoutes);
app.use("/api/suppliers", supplierRoutes);

/* MongoDB Connection */

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

/* Server */

const PORT = process.env.PORT || 8000;
const { exec } = require("child_process");

function startServer() {
    const server = app.listen(PORT, () => {
        console.log(`Server running on ${PORT}`);
    });

    server.on("error", (err) => {
        if (err.code === "EADDRINUSE") {
            console.log(`Port ${PORT} is busy (already in use). Auto-killing the stray process...`);
            exec(`npx --yes kill-port ${PORT}`, (error) => {
                if (error) {
                    console.error(`Could not kill port ${PORT} automatically. Please close other terminals.`);
                } else {
                    console.log(`Successfully freed port ${PORT}. Restarting server...`);
                    setTimeout(startServer, 1000);
                }
            });
        } else {
            console.error("Server error:", err);
        }
    });
}

startServer();
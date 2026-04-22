const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");

exports.getDashboardStats = async (req, res) => {
    try {
        // Enforcing fixed users based on user requirement: 1 Admin, 1 Manager, 2 Staff = 4 total system users
        const totalUsers = 4;
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();
        const lowStockCount = await Product.countDocuments({ stock: { $lt: 10 } });

        // --- NEW STATS FOR STAFF ---
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const totalOrdersToday = await Order.countDocuments({
            order_date: { $gte: startOfDay, $lte: endOfDay }
        });

        const todayOrders = await Order.find({ order_date: { $gte: startOfDay, $lte: endOfDay } });
        const totalSalesToday = todayOrders.reduce((acc, order) => acc + (order.total_amount || 0), 0);

        const availableProductsCount = await Product.countDocuments({ stock: { $gt: 0 } });
        const pendingOrdersCount = await Order.countDocuments({ status: "Pending" });
        // --- END NEW STATS ---

        // 1. Calculate Monthly Sales
        const monthlySales = await Order.aggregate([
            {
                $group: {
                    _id: { $month: "$order_date" },
                    total: { $sum: "$total_amount" },
                    totalProfit: { $sum: "$total_profit" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // 2. Calculate Top 5 Products
        const topProducts = await OrderItem.aggregate([
            {
                $group: {
                    _id: "$product_id",
                    totalSold: { $sum: "$quantity" },
                    totalProfit: { $sum: "$profit" }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "details"
                }
            },
            { $unwind: "$details" }
        ]);

        // 3. Overall Revenue & Profit
        const orders = await Order.find();
        const totalRevenue = orders.reduce((acc, order) => acc + (order.total_amount || 0), 0);
        const totalCost = orders.reduce((acc, order) => acc + (order.total_cost || 0), 0);
        const totalProfit = orders.reduce((acc, order) => acc + (order.total_profit || 0), 0);

        res.json({
            totalUsers,
            totalProducts,
            totalOrders,
            totalRevenue,
            totalCost,
            totalProfit,
            lowStockCount,
            monthlySales,
            topProducts,
            totalOrdersToday,
            totalSalesToday,
            availableProductsCount,
            pendingOrdersCount
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.getProfitStats = async (req, res) => {
    try {
        // 1. Get all products
        const products = await Product.find();

        // 2. Get all order items with lookup for product details
        const soldData = await OrderItem.aggregate([
            {
                $group: {
                    _id: "$product_id",
                    totalQtySold: { $sum: "$quantity" },
                    totalRevenue: { $sum: { $multiply: ["$price", "$quantity"] } }
                }
            }
        ]);

        // 3. Build per-product profit breakdown
        const productProfit = soldData.map(item => {
            const prod = products.find(p => String(p._id) === String(item._id));
            if (!prod) return null;

            // Actual profit calculation
            const sellPrice    = prod.price || 0;
            const costPrice    = prod.cost_price || 0;
            const qtySold      = item.totalQtySold;
            const totalCost    = costPrice * qtySold;
            const totalRevenue = item.totalRevenue;
            const netProfit    = totalRevenue - totalCost;
            let margin = "0.00";
            if (totalCost !== 0) margin = ((netProfit / totalCost) * 100).toFixed(2);
            
            let status = "break-even";
            if (netProfit > 0) status = "profitable";
            else if (netProfit < 0) status = "loss";

            return {
                productId:    prod._id,
                productName:  prod.name,
                category:     prod.category,
                costPrice,
                sellPrice,
                qtySold,
                totalCost,
                totalRevenue,
                netProfit,
                margin,
                status
            };
        }).filter(Boolean);

        // 4. Monthly profit trend (revenue - actual cost per month)
        const monthlyRevenue = await Order.aggregate([
            {
                $group: {
                    _id: { $month: "$order_date" },
                    revenue: { $sum: "$total_amount" },
                    profit: { $sum: "$total_profit" },
                    cost: { $sum: "$total_cost" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        const monthlyProfit = monthlyRevenue.map(m => ({
            month:   m._id,
            revenue: m.revenue,
            cost:    m.cost,
            profit:  m.profit
        }));

        // 5. Summary totals
        const totalRevenue = productProfit.reduce((a, p) => a + p.totalRevenue, 0);
        const totalCost    = productProfit.reduce((a, p) => a + p.totalCost, 0);
        const netProfit    = totalRevenue - totalCost;
        const profitMargin = totalCost !== 0 ? ((netProfit / totalCost) * 100).toFixed(2) : "0.00";

        res.json({
            summary: { totalRevenue, totalCost, netProfit, profitMargin },
            productProfit,
            monthlyProfit
        });

    } catch (error) {
        console.error("Error fetching profit stats:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

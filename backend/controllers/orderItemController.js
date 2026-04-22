const OrderItem = require("../models/OrderItem");

exports.getOrderItems = async (req, res) => {
    try {
        const { order_id } = req.query;
        const query = order_id ? { order_id: Number(order_id) } : {};
        const data = await OrderItem.find(query).populate("product_id", "name category price");
        res.json(data);
    } catch (error) {
        console.error("Error fetching order items:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

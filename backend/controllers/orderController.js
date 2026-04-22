const Order = require("../models/Order");
const Product = require("../models/Product");
const OrderItem = require("../models/OrderItem");
const twilio = require('twilio');

exports.createOrder = async (req, res) => {
  try {
    const { user_id, customer_name, phone, total_amount, products } = req.body;

    const lastOrder = await Order.findOne().sort({ _id: -1 });
    const orderId = lastOrder ? lastOrder._id + 1 : 1001;

    const order = new Order({
      _id: orderId,
      user_id,
      customer_name,
      phone,
      total_amount
    });
    await order.save();

    let lastOrderItem = await OrderItem.findOne().sort({ _id: -1 });
    let orderItemId = lastOrderItem ? lastOrderItem._id + 1 : 5001;

    let totalCost = 0;
    let totalProfit = 0;

    for (const item of products) {
      const product = await Product.findById(item.id);
      const cost_price = product ? product.cost_price : 0;
      const profit = (item.price - cost_price) * item.qty;
      const itemCost = cost_price * item.qty;

      const orderItem = new OrderItem({
        _id: orderItemId++,
        order_id: orderId,
        product_id: item.id,
        quantity: item.qty,
        price: item.price,
        cost_price: cost_price,
        profit: profit
      });
      await orderItem.save();

      totalCost += itemCost;
      totalProfit += profit;

      await Product.findByIdAndUpdate(item.id, {
        $inc: { stock: -item.qty }
      });
    }

    order.total_cost = totalCost;
    // Net Profit = totalRevenue - totalCost
    // Ensure profit accurately reflects any discounts applied to the total_amount
    order.total_profit = total_amount - totalCost;
    await order.save();

    // Send real SMS if phone exists and Twilio is configured
    if (phone && phone.trim() !== "") {
      try {
        const sid = process.env.TWILIO_ACCOUNT_SID;
        const auth = process.env.TWILIO_AUTH_TOKEN;
        const twilioPhone = process.env.TWILIO_PHONE_NUMBER;
        
        if (sid && auth && sid !== "your_account_sid_here") {
          const client = twilio(sid, auth);
          // Auto add +91 for Indian numbers if country code missing
          const toPhone = phone.startsWith('+') ? phone : `+91${phone}`;
          
          await client.messages.create({
            body: `Thank you for your purchase! A sum of ₹${total_amount} has been spent on your recent order #${orderId} at Retail POS.`,
            to: toPhone,
            from: twilioPhone
          });
          console.log(`Real SMS sent successfully to ${toPhone}`);
        } else {
          console.log("Twilio credentials not configured. Skipping real SMS.");
        }
      } catch (smsError) {
        console.error("Failed to send real SMS:", smsError.message);
      }
    }

    res.json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Error creating order" });
  }
};

exports.getOrders = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "User") {
      query = { user_id: req.user.id };
    }
    const data = await Order.find(query).populate("user_id", "name email");
    res.json(data);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    // Validate ownership for User role (Customers)
    if (req.user.role === "User" && parseInt(order.user_id) !== req.user.id) {
       return res.status(403).json({ message: "Unauthorized to cancel this order" });
    }

    if (order.status === "Cancelled" || order.status === "Delivered" || order.status === "Refunded") {
        return res.status(400).json({ message: "Cannot cancel this order at its current status" });
    }

    // Restore stock
    const items = await OrderItem.find({ order_id: id });
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product_id, {
        $inc: { stock: item.quantity }
      });
    }

    order.status = "Cancelled";
    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (error) {
    console.error("Error cancelling order:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.searchOrders = async (req, res) => {
    try {
        const { date, itemName } = req.query;
        let matchStage = {};

        // If date is provided (YYYY-MM-DD), filter by start and end of that day locally or via DB query
        if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            matchStage.order_date = { $gte: startDate, $lte: endDate };
        }

        // We will fetch orders that match the date
        let ordersQuery = Order.find(matchStage).populate("user_id", "name email");
        let orders = await ordersQuery.exec();

        // If itemName is provided, filter orders to only those that contain the item
        if (itemName) {
            const products = await Product.find({ name: { $regex: itemName, $options: "i" } });
            const productIds = products.map(p => p._id);
            
            // Find all order items matching these products
            const orderItems = await OrderItem.find({ product_id: { $in: productIds } });
            const validOrderIds = new Set(orderItems.map(item => item.order_id));
            
            orders = orders.filter(o => validOrderIds.has(o._id));
            
            // Optionally, map the specific ordered quantites
            // We'll attach matched item details so the frontend can display it
            orders = orders.map(o => {
                const matchedItemsForOrder = orderItems.filter(oi => oi.order_id === o._id);
                return {
                    ...o.toObject(),
                    matchedItems: matchedItemsForOrder.map(oi => {
                        const prod = products.find(p => p._id === oi.product_id);
                        return { productName: prod ? prod.name : "Unknown", quantity: oi.quantity };
                    })
                };
            });
        }

        res.json(orders);
    } catch (error) {
        console.error("Error searching orders:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (req.user.role === "User" && parseInt(order.user_id) !== req.user.id) {
       return res.status(403).json({ message: "Unauthorized to cancel this order" });
    }

    const items = await OrderItem.find({ order_id: id });
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product_id, {
        $inc: { stock: item.quantity }
      });
    }

    await OrderItem.deleteMany({ order_id: id });
    await Order.findByIdAndDelete(id);

    res.json({ message: "Order cancelled and stock restored" });
  } catch (error) {
    console.error("Error deleting order:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
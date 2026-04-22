const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Order = require('./models/Order');
const OrderItem = require('./models/OrderItem');
const Product = require('./models/Product');

async function testAggregation() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('--- Database Stats ---');
        console.log('Total Orders:', await Order.countDocuments());
        console.log('Total OrderItems:', await OrderItem.countDocuments());

        console.log('--- Monthly Sales Aggregation ---');
        const monthlySales = await Order.aggregate([
            {
                $group: {
                    _id: { $month: "$order_date" },
                    total: { $sum: "$total_amount" }
                }
            }
        ]);
        console.log(JSON.stringify(monthlySales, null, 2));

        console.log('--- Top Products Aggregation ---');
        const topProducts = await OrderItem.aggregate([
            {
                $group: {
                    _id: "$product_id",
                    totalSold: { $sum: "$quantity" }
                }
            }
        ]);
        console.log(JSON.stringify(topProducts, null, 2));

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

testAggregation();

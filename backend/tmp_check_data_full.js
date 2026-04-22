const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Order = require('./models/Order');
const OrderItem = require('./models/OrderItem');
const Product = require('./models/Product');

async function testAggregation() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        console.log('--- Full Top Products Aggregation ---');
        const topProducts = await OrderItem.aggregate([
            {
                $group: {
                    _id: "$product_id",
                    totalSold: { $sum: "$quantity" }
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
        console.log('Top Products Result:', JSON.stringify(topProducts, null, 2));

        console.log('--- Check Products Collection Name ---');
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

testAggregation();

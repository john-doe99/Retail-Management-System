const mongoose = require("mongoose");
const User = require("./models/User");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const users = await User.find({});
    console.log("Current Users in DB:");
    users.forEach(u => console.log(`ID: ${u._id}, Email: ${u.email}, Role: ${u.role}`));
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});

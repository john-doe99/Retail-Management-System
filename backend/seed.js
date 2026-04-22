const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
require("dotenv").config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    let user = await User.findOne({ email: "admin@test.com" });
    if (!user) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("password123", salt);
        user = new User({ name: "Admin", email: "admin@test.com", password: hashedPassword, role: "admin" });
        await user.save();
        console.log("Admin user created (admin@test.com / password123)");
    } else {
        console.log("Admin user already exists");
    }
    process.exit();
}).catch(err => {
    console.log(err);
    process.exit(1);
});

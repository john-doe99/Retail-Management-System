const mongoose = require("mongoose");
const User = require("./models/User");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const users = await User.find({}, { email: 1 });
    console.log("Current Users:", users.map(u => u.email));
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});

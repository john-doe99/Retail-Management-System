const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const User = require('./models/User');

async function testLogin(email, password) {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            process.exit();
        }
        const isMatch = await bcrypt.compare(password, user.password);
        console.log(`Password match for ${email} / ${password}:`, isMatch);
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

const email = process.argv[2] || 'admin@gmail.com';
const password = process.argv[3] || '123456';
testLogin(email, password);

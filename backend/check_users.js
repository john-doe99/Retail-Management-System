const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const User = require('./models/User');

async function check() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected');
        const user = await User.findOne({ email: 'admin@gmail.com' });
        console.log('User admin@gmail.com found:', user ? 'YES' : 'NO');
        if (user) {
            console.log('User Role:', user.role);
        }
        const allUsers = await User.find({}, { email: 1 });
        console.log('All users in DB:', allUsers.map(u => u.email));
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();

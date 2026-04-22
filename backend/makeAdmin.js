const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function makeAdmin() {
    try {
        // Connect
        await mongoose.connect('mongodb://localhost:27017/smart_tender_platform');
        console.log('Connected to DB');

        // Get User model
        const userSchema = new mongoose.Schema({
            name: String, email: String, password: String, mobileNumber: String,
            role: String, isAdmin: Boolean, status: String
        });
        const User = mongoose.model('User', userSchema);

        // Delete old
        await User.deleteMany({ email: 'superadmin@example.com' });
        console.log('Old deleted');

        // Hash password - SIMPLE WAY
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash('Admin@123', salt);
        
        console.log('Generated hash:', hash);

        // Create new
        const admin = new User({
            name: 'Super Admin',
            email: 'superadmin@example.com',
            password: hash,
            mobileNumber: '9999999999',
            role: 'super_admin',
            isAdmin: true,
            status: 'active'
        });

        await admin.save();
        
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ SUPER ADMIN CREATED!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Email: superadmin@example.com');
        console.log('Password: Admin@123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        process.exit();
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
}

makeAdmin();
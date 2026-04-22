const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function createNew() {
    await mongoose.connect('mongodb://localhost:27017/smart_tender_platform');
    
    const userSchema = new mongoose.Schema({
        name: String, email: String, password: String, mobileNumber: String,
        role: String, isAdmin: Boolean, status: String, isEmailVerified: Boolean,
        companyId: mongoose.Schema.Types.ObjectId
    });
    const User = mongoose.model('User', userSchema);
    
    // Delete old super admin
    await User.deleteMany({ email: 'superadmin@example.com' });
    console.log('Old admin deleted');
    
    // Hash password
    const hashedPassword = await bcrypt.hash('SuperAdmin@123', 12);
    
    // Create new super admin
    const admin = new User({
        name: 'Super Admin',
        email: 'superadmin@example.com',
        password: hashedPassword,
        mobileNumber: '9999999999',
        companyId: new mongoose.Types.ObjectId(),
        role: 'super_admin',
        isAdmin: true,
        status: 'active',
        isEmailVerified: true
    });
    
    await admin.save();
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ NEW SUPER ADMIN CREATED!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email: superadmin@example.com');
    console.log('Password: SuperAdmin@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    process.exit();
}

createNew();
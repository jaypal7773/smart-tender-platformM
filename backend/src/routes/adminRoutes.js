const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { isSuperAdmin } = require('../middleware/admin');
const User = require('../models/User');
const mongoose = require('mongoose');

// All admin routes require authentication and super admin privileges
router.use(protect);
router.use(isSuperAdmin);

// Create new admin
router.post('/create', async (req, res) => {
    try {
        console.log('=== CREATE ADMIN API ===');
        console.log('Request body:', req.body);
        
        const { name, email, password, mobileNumber, role } = req.body;
        
        // Validation
        if (!name || !email || !password || !mobileNumber) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }
        
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }
        
        // Create new admin
        const newAdmin = new User({
            name,
            email,
            password,
            mobileNumber,
            companyId: new mongoose.Types.ObjectId(),
            role: role || 'admin',
            isAdmin: true,
            status: 'active',
            isEmailVerified: true
        });
        
        await newAdmin.save();
        
        console.log('✅ Admin created successfully:', email);
        
        res.status(201).json({
            success: true,
            message: 'Admin created successfully',
            data: {
                user: {
                    id: newAdmin._id,
                    name: newAdmin.name,
                    email: newAdmin.email,
                    role: newAdmin.role,
                    mobileNumber: newAdmin.mobileNumber
                }
            }
        });
    } catch (error) {
        console.error('Error creating admin:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get all users
router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get user by ID
router.get('/users/:userId', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update user role
router.put('/users/:userId/role', async (req, res) => {
    try {
        const { role } = req.body;
        const validRoles = ['super_admin', 'admin', 'procurement_manager', 'bid_manager', 'analyst', 'viewer'];
        
        if (!validRoles.includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }
        
        const user = await User.findByIdAndUpdate(
            req.params.userId,
            { role, isAdmin: role === 'admin' || role === 'super_admin' },
            { new: true }
        ).select('-password');
        
        res.json({ success: true, message: 'Role updated', data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Update user status
router.put('/users/:userId/status', async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['active', 'inactive', 'suspended'];
        
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }
        
        const user = await User.findByIdAndUpdate(
            req.params.userId,
            { status },
            { new: true }
        ).select('-password');
        
        res.json({ success: true, message: `User ${status}`, data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete user
router.delete('/users/:userId', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get stats
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeUsers = await User.countDocuments({ status: 'active' });
        const adminUsers = await User.countDocuments({ role: { $in: ['admin', 'super_admin'] } });
        const analystUsers = await User.countDocuments({ role: 'analyst' });
        
        res.json({
            success: true,
            data: {
                totalUsers,
                activeUsers,
                adminUsers,
                analystUsers,
                inactiveUsers: totalUsers - activeUsers
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
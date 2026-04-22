const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    register,
    login,
    logout,
    getMe,
    updateProfile,
    changePassword,
    getPermissions,
    getSecuritySettings,
    verifyToken,
    refreshToken,
    forgotPassword,
    resetPassword,
    deleteAccount,
    // Admin functions
    adminGetAllUsers,
    adminGetUserById,
    adminUpdateUserRole,
    adminUpdateUserStatus,
    adminDeleteUser,
    adminGetStats,
    adminCreateUser
} = require('../controllers/authController');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/refresh-token', refreshToken);

// Protected routes
router.use(protect);

// User Profile Routes
router.get('/me', getMe);
router.put('/profile', updateProfile);  // ← Make sure this exists
router.put('/change-password', changePassword);
router.post('/logout', logout);
router.delete('/delete-account', deleteAccount);
router.get('/permissions', getPermissions);
router.get('/security', getSecuritySettings);
router.get('/verify-token', verifyToken);

// Admin routes (if you want to keep them here)
router.get('/admin/users', adminGetAllUsers);
router.get('/admin/users/:userId', adminGetUserById);
router.put('/admin/users/:userId/role', adminUpdateUserRole);
router.put('/admin/users/:userId/status', adminUpdateUserStatus);
router.delete('/admin/users/:userId', adminDeleteUser);
router.get('/admin/stats', adminGetStats);
router.post('/admin/create', adminCreateUser);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword)
;

module.exports = router;
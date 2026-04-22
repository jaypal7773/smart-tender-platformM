const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect middleware - verifies JWT token
const protect = async (req, res, next) => {
    let token;
    
    // Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    
    // Check if token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route. Please login.'
        });
    }
    
    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        // Find user
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists'
            });
        }
        
        // Check if user is active
        if (user.status !== 'active') {
            return res.status(401).json({
                success: false,
                message: `Account is ${user.status}. Please contact support.`
            });
        }
        
        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired. Please login again.',
                code: 'TOKEN_EXPIRED'
            });
        }
        
        return res.status(401).json({
            success: false,
            message: 'Invalid token. Please login again.',
            code: 'INVALID_TOKEN'
        });
    }
};

// Authorize middleware - checks if user has required role
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${roles.join(' or ')}`,
                requiredRoles: roles,
                currentRole: req.user.role
            });
        }
        
        next();
    };
};

// Check permission middleware
const hasPermission = (resource, action) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }
        
        // Define role-based permissions
        const permissions = {
            super_admin: ['*'],
            admin: ['manage_users', 'manage_tenders', 'view_reports', 'manage_settings'],
            procurement_manager: ['create_tender', 'edit_tender', 'view_tender', 'approve_bid'],
            bid_manager: ['create_bid', 'edit_bid', 'submit_bid', 'view_tender'],
            analyst: ['view_tender', 'view_reports', 'analyze_tender'],
            viewer: ['view_tender']
        };
        
        const userPermissions = permissions[req.user.role] || [];
        const requiredPermission = `${action}_${resource}`;
        
        if (!userPermissions.includes('*') && !userPermissions.includes(requiredPermission)) {
            return res.status(403).json({
                success: false,
                message: `You don't have permission to ${action} ${resource}`
            });
        }
        
        next();
    };
};

module.exports = { protect, authorize, hasPermission };
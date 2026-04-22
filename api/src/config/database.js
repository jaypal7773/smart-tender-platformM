const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            family: 4,
            retryWrites: true
        });
        
        logger.info(`MongoDB Connected: ${conn.connection.host}`);
        
        // Handle connection events
        mongoose.connection.on('error', (err) => {
            logger.error('MongoDB connection error:', err);
        });
        
        mongoose.connection.on('disconnected', () => {
            logger.warn('MongoDB disconnected, attempting to reconnect...');
        });
        
        mongoose.connection.on('reconnected', () => {
            logger.info('MongoDB reconnected');
        });
        
        // Create indexes for better performance
        await createIndexes();
        
        return conn;
    } catch (error) {
        logger.error('MongoDB connection failed:', error);
        process.exit(1);
    }
};

const createIndexes = async () => {
    try {
        const db = mongoose.connection.db;
        
        if (!db) {
            logger.warn('Database not ready for index creation');
            return;
        }
        
        // Tender indexes
        const tenderCollection = db.collection('tenders');
        if (tenderCollection) {
            await tenderCollection.createIndexes([
                { key: { bidSubmissionDeadline: 1, eligibilityScore: -1 } },
                { key: { source: 1, sourceId: 1 }, unique: true, sparse: true },
                { key: { keywords: 1 } },
                { key: { category: 1, status: 1 } },
                { key: { hash: 1 } },
                { key: { createdAt: -1 } }
            ]);
        }
        
        // User indexes
        const userCollection = db.collection('users');
        if (userCollection) {
            await userCollection.createIndexes([
                { key: { email: 1 }, unique: true },
                { key: { companyId: 1, role: 1 } },
                { key: { status: 1 } },
                { key: { 'sessions.sessionId': 1 } },
                { key: { 'sessions.refreshToken': 1 } },
                { key: { resetPasswordToken: 1 } }
            ]);
        }
        
        // Audit log indexes
        const auditLogCollection = db.collection('auditlogs');
        if (auditLogCollection) {
            await auditLogCollection.createIndexes([
                { key: { userId: 1, createdAt: -1 } },
                { key: { companyId: 1, createdAt: -1 } },
                { key: { action: 1, resource: 1 } },
                { key: { createdAt: 1 }, expireAfterSeconds: 31536000 } // 1 year TTL
            ]);
        }
        
        // Company profile indexes
        const companyCollection = db.collection('companyprofiles');
        if (companyCollection) {
            await companyCollection.createIndexes([
                { key: { userId: 1 }, unique: true },
                { key: { 'financials.annualTurnover.current': 1 } },
                { key: { 'categories.type': 1 } }
            ]);
        }
        
        // Workflow indexes
        const workflowCollection = db.collection('bidworkflows');
        if (workflowCollection) {
            await workflowCollection.createIndexes([
                { key: { companyId: 1, status: 1 } },
                { key: { tenderId: 1 }, unique: true },
                { key: { currentStep: 1, updatedAt: 1 } }
            ]);
        }
        
        logger.info('Database indexes created successfully');
    } catch (error) {
        logger.error('Error creating indexes:', error);
    }
};

const disconnectDB = async () => {
    try {
        await mongoose.disconnect();
        logger.info('MongoDB disconnected');
    } catch (error) {
        logger.error('Error disconnecting MongoDB:', error);
    }
};

module.exports = { connectDB, disconnectDB, createIndexes };
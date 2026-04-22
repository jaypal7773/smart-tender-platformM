const CompanyProfile = require('../models/CompanyProfile');

// Create company (Admin only)
exports.createCompany = async (req, res) => {
    try {
        console.log('=== CREATE COMPANY API ===');
        console.log('Request Body:', req.body);
        console.log('User:', req.user?.email, 'Role:', req.user?.role);
        
        const { userId, companyName, registrationNumber, gstin, pan, financials, teamCapabilities } = req.body;
        
        // Validation
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'User ID is required'
            });
        }
        
        if (!companyName) {
            return res.status(400).json({
                success: false,
                message: 'Company name is required'
            });
        }
        
        // Check if company already exists for this user
        const existingCompany = await CompanyProfile.findOne({ userId });
        if (existingCompany) {
            return res.status(400).json({
                success: false,
                message: 'Company already exists for this user'
            });
        }
        
        // Create new company
        const company = new CompanyProfile({
            userId,
            companyName,
            registrationNumber: registrationNumber || '',
            gstin: gstin || '',
            pan: pan || '',
            financials: {
                annualTurnover: {
                    current: financials?.annualTurnover?.current || 0,
                    previous: financials?.annualTurnover?.previous || 0
                },
                netWorth: financials?.netWorth || 0,
                profitAfterTax: financials?.profitAfterTax || 0
            },
            teamCapabilities: {
                totalEmployees: teamCapabilities?.totalEmployees || 0,
                technicalStaff: teamCapabilities?.technicalStaff || 0,
                projectManagers: teamCapabilities?.projectManagers || 0
            },
            createdBy: req.user.id
        });
        
        await company.save();
        
        console.log('✅ Company created successfully:', company.companyName);
        console.log('Turnover saved:', company.financials?.annualTurnover?.current);
        
        res.status(201).json({
            success: true,
            message: 'Company created successfully',
            data: company
        });
        
    } catch (error) {
        console.error('Create company error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get all companies (Admin only)
exports.getAllCompanies = async (req, res) => {
    try {
        const companies = await CompanyProfile.find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        
        res.status(200).json({
            success: true,
            data: companies
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get company by ID
exports.getCompanyById = async (req, res) => {
    try {
        const company = await CompanyProfile.findById(req.params.id)
            .populate('userId', 'name email');
        
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: company
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update company
exports.updateCompany = async (req, res) => {
    try {
        const company = await CompanyProfile.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedBy: req.user.id },
            { new: true, runValidators: true }
        );
        
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Company updated successfully',
            data: company
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete company
exports.deleteCompany = async (req, res) => {
    try {
        const company = await CompanyProfile.findByIdAndDelete(req.params.id);
        
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company not found'
            });
        }
        
        res.status(200).json({
            success: true,
            message: 'Company deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get user's own company
exports.getMyCompany = async (req, res) => {
    try {
        const company = await CompanyProfile.findOne({ userId: req.user.id });
        
        if (!company) {
            return res.status(404).json({
                success: false,
                message: 'Company profile not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: company
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update user's own company (upsert)
exports.updateMyCompany = async (req, res) => {
    try {
        const { companyName, registrationNumber, gstin, pan, financials, teamCapabilities } = req.body;
        
        const company = await CompanyProfile.findOneAndUpdate(
            { userId: req.user.id },
            {
                userId: req.user.id,
                companyName,
                registrationNumber,
                gstin,
                pan,
                financials,
                teamCapabilities,
                updatedBy: req.user.id
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        
        res.status(200).json({
            success: true,
            message: 'Company saved successfully',
            data: company
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
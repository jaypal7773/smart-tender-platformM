const mongoose = require('mongoose');

const companyProfileSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true },
    registrationNumber: String,
    gstin: String,
    pan: String,
    financials: {
        annualTurnover: { 
            current: { type: Number, default: 0 },
            previous: { type: Number, default: 0 },
            lastUpdated: { type: Date, default: Date.now }
        },
        netWorth: { type: Number, default: 0 },
        profitAfterTax: { type: Number, default: 0 },
        bankGuaranteeLimit: { type: Number, default: 0 }
    },
    certifications: [{
        name: String,
        certificateNumber: String,
        issuingAuthority: String,
        issueDate: Date,
        validUntil: Date,
        isActive: { type: Boolean, default: true }
    }],
    pastProjects: [{
        projectName: String,
        projectValue: Number,
        completionDate: Date,
        clientName: String,
        isSuccessful: { type: Boolean, default: true },
        description: String
    }],
    operationalLocations: [{
        state: String,
        city: String,
        hasOffice: { type: Boolean, default: false },
        pincode: String,
        address: String
    }],
    teamCapabilities: {
        totalEmployees: { type: Number, default: 0 },
        technicalStaff: { type: Number, default: 0 },
        projectManagers: { type: Number, default: 0 },
        annualRecruitment: { type: Number, default: 0 }
    }
}, { timestamps: true });

module.exports = mongoose.model('CompanyProfile', companyProfileSchema);
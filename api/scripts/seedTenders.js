const mongoose = require('mongoose');
require('dotenv').config();

const sampleTenders = [
    {
        title: "IT Hardware Supply",
        description: "Supply of 500 desktop computers, 100 laptops",
        estimatedValue: { amount: 25000000, currency: "INR" },
        category: "IT Software",
        bidSubmissionDeadline: new Date("2024-03-15"),
        status: "active",
        eligibilityScore: 85
    },
    {
        title: "Office Building Construction",
        description: "Construction of 5-story office building",
        estimatedValue: { amount: 150000000, currency: "INR" },
        category: "Infrastructure",
        bidSubmissionDeadline: new Date("2024-03-20"),
        status: "active",
        eligibilityScore: 45
    },
    {
        title: "Cloud Migration Services",
        description: "Migration to cloud infrastructure",
        estimatedValue: { amount: 30000000, currency: "INR" },
        category: "IT Software",
        bidSubmissionDeadline: new Date("2024-03-10"),
        status: "expired",
        eligibilityScore: 92
    },
    {
        title: "Security Services",
        description: "Comprehensive security services",
        estimatedValue: { amount: 8000000, currency: "INR" },
        category: "Services",
        bidSubmissionDeadline: new Date("2024-03-25"),
        status: "active",
        eligibilityScore: 70
    },
    {
        title: "E-Governance Portal",
        description: "Citizen services portal",
        estimatedValue: { amount: 50000000, currency: "INR" },
        category: "IT Software",
        bidSubmissionDeadline: new Date("2024-03-18"),
        status: "active",
        eligibilityScore: 78
    }
];

async function seedTenders() {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_tender_platform';
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to MongoDB');

        const tenderSchema = new mongoose.Schema({
            title: String, description: String, estimatedValue: Object,
            category: String, bidSubmissionDeadline: Date, status: String, eligibilityScore: Number
        });
        const Tender = mongoose.model('Tender', tenderSchema);

        await Tender.deleteMany({});
        console.log('🗑️ Cleared existing tenders');

        await Tender.insertMany(sampleTenders);
        console.log(`✅ ${sampleTenders.length} tenders added successfully!`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

seedTenders();
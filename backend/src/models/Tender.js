const mongoose = require('mongoose');

const tenderSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    estimatedValue: { amount: Number, currency: { type: String, default: 'INR' } },
    category: String,
    bidSubmissionDeadline: Date,
    status: { 
        type: String, 
        enum: ['active', 'pending', 'completed', 'expired', 'draft'], 
        default: 'pending' 
    },
    eligibilityScore: { type: Number, default: 0 },
    source: { type: String, default: 'manual' }
}, { timestamps: true });

module.exports = mongoose.model('Tender', tenderSchema);
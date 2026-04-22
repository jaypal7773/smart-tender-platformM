const Tender = require('../models/Tender');

// Get all tenders
exports.getTenders = async (req, res) => {
    try {
        const tenders = await Tender.find().sort({ createdAt: -1 });
        res.json({ success: true, data: tenders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single tender
exports.getTenderById = async (req, res) => {
    try {
        const tender = await Tender.findById(req.params.id);
        if (!tender) return res.status(404).json({ success: false, message: 'Tender not found' });
        res.json({ success: true, data: tender });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create tender
exports.createTender = async (req, res) => {
    try {
        const tender = new Tender({
            ...req.body,
            createdBy: req.user.id,
            source: 'manual'
        });
        await tender.save();
        res.status(201).json({ success: true, message: 'Tender created', data: tender });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update tender
exports.updateTender = async (req, res) => {
    try {
        const tender = await Tender.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedBy: req.user.id },
            { new: true }
        );
        res.json({ success: true, message: 'Tender updated', data: tender });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete tender
exports.deleteTender = async (req, res) => {
    try {
        await Tender.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Tender deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update tender status
exports.updateTenderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const tender = await Tender.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );
        res.json({ success: true, message: 'Status updated', data: tender });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get tender statistics
exports.getTenderStats = async (req, res) => {
    try {
        const total = await Tender.countDocuments();
        const active = await Tender.countDocuments({ status: 'active' });
        const expired = await Tender.countDocuments({ status: 'expired' });
        const highValue = await Tender.countDocuments({ 'estimatedValue.amount': { $gt: 50000000 } });
        
        res.json({ success: true, data: { total, active, expired, highValue } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
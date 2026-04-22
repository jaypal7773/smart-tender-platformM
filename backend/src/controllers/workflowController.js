const BidWorkflow = require('../models/BidWorkflow');
const CompanyProfile = require('../models/CompanyProfile');

// Get all workflows
exports.getWorkflows = async (req, res) => {
    try {
        const workflows = await BidWorkflow.find()
            .populate('tenderId', 'title')
            .populate('companyId', 'companyName');
        res.json({ success: true, data: workflows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create workflow
exports.createWorkflow = async (req, res) => {
    try {
        // Get company ID from logged-in user
        const company = await CompanyProfile.findOne({ userId: req.user.id });
        if (!company) {
            return res.status(400).json({ success: false, message: 'Company profile not found' });
        }

        const workflow = new BidWorkflow({
            tenderId: req.body.tenderId,
            companyId: company._id,
            status: req.body.status || 'not_started',
            currentStep: req.body.currentStep || 'discovery',
            createdBy: req.user.id
        });
        await workflow.save();
        res.status(201).json({ success: true, data: workflow });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getWorkflowById = async (req, res) => {
    try {
        const workflow = await BidWorkflow.findById(req.params.id)
            .populate('tenderId', 'title description estimatedValue bidSubmissionDeadline')
            .populate('companyId', 'companyName')
            .populate('team.userId', 'name email')
            .populate('createdBy', 'name email');
        if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });
        res.json({ success: true, data: workflow });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update workflow
exports.updateWorkflow = async (req, res) => {
    try {
        const workflow = await BidWorkflow.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updatedBy: req.user.id },
            { new: true }
        );
        if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });
        res.json({ success: true, data: workflow });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete workflow
exports.deleteWorkflow = async (req, res) => {
    try {
        const workflow = await BidWorkflow.findByIdAndDelete(req.params.id);
        if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });
        res.json({ success: true, message: 'Workflow deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
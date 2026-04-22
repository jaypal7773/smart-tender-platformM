const Tender = require('../models/Tender');
const BidWorkflow = require('../models/BidWorkflow');
const CompanyProfile = require('../models/CompanyProfile');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        // Tender statistics
        const totalTenders = await Tender.countDocuments();
        const eligibleTenders = await Tender.countDocuments({ eligibilityScore: { $gte: 60 } });
        const analyzedTenders = await Tender.countDocuments({ status: 'analyzed' });
        
        // Workflow statistics for the user's company
        const company = await CompanyProfile.findOne({ userId: req.user.id });
        let workflowStats = { submitted: 0, awarded: 0, winRate: 0 };
        
        if (company) {
            const submitted = await BidWorkflow.countDocuments({ 
                companyId: company._id, 
                status: 'submitted' 
            });
            const awarded = await BidWorkflow.countDocuments({ 
                companyId: company._id, 
                status: 'awarded' 
            });
            workflowStats = {
                submitted,
                awarded,
                winRate: submitted > 0 ? ((awarded / submitted) * 100).toFixed(2) : 0
            };
        }
        
        // Priority distribution
        const priorityStats = await Tender.aggregate([
            { $group: { _id: '$deadlinePriority', count: { $sum: 1 } } }
        ]);
        
        res.json({
            success: true,
            data: {
                tenders: {
                    total: totalTenders,
                    eligible: eligibleTenders,
                    analyzed: analyzedTenders,
                    byPriority: priorityStats
                },
                workflows: workflowStats
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
};

// Get tender analytics
exports.getTenderAnalytics = async (req, res) => {
    try {
        const { period = 'month' } = req.query;
        
        let dateRange = new Date();
        if (period === 'week') dateRange.setDate(dateRange.getDate() - 7);
        else if (period === 'month') dateRange.setMonth(dateRange.getMonth() - 1);
        else if (period === 'quarter') dateRange.setMonth(dateRange.getMonth() - 3);
        else if (period === 'year') dateRange.setFullYear(dateRange.getFullYear() - 1);
        
        const tendersOverTime = await Tender.aggregate([
            { $match: { createdAt: { $gte: dateRange } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    count: { $sum: 1 },
                    avgScore: { $avg: '$eligibilityScore' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
        ]);
        
        const topCategories = await Tender.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);
        
        res.json({
            success: true,
            data: {
                tendersOverTime,
                topCategories,
                period
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get performance metrics
exports.getPerformanceMetrics = async (req, res) => {
    try {
        const company = await CompanyProfile.findOne({ userId: req.user.id });
        let metrics = {
            totalBids: 0,
            submittedBids: 0,
            awardedBids: 0,
            winRate: 0,
            totalBidValue: 0,
            totalAwardedValue: 0
        };
        
        if (company) {
            const workflows = await BidWorkflow.find({ companyId: company._id });
            metrics.totalBids = workflows.length;
            metrics.submittedBids = workflows.filter(w => w.status === 'submitted' || w.status === 'awarded').length;
            metrics.awardedBids = workflows.filter(w => w.status === 'awarded').length;
            metrics.winRate = metrics.submittedBids > 0 
                ? ((metrics.awardedBids / metrics.submittedBids) * 100).toFixed(2) 
                : 0;
        }
        
        res.json({ success: true, data: metrics });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get notifications
exports.getNotifications = async (req, res) => {
    try {
        // Get upcoming deadlines (next 7 days)
        const upcomingTenders = await Tender.find({
            bidSubmissionDeadline: { 
                $gte: new Date(), 
                $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
            },
            eligibilityScore: { $gte: 60 }
        })
        .sort({ bidSubmissionDeadline: 1 })
        .limit(5)
        .select('title bidSubmissionDeadline eligibilityScore');
        
        res.json({
            success: true,
            data: {
                upcomingDeadlines: upcomingTenders,
                notifications: []
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
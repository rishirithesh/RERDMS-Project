const Incident = require('../models/Incident');
const Resource = require('../models/Resource');

// @desc    Get dashboard statistics using Aggregation Pipeline
// @route   GET /api/stats
exports.getDashboardStats = async (req, res) => {
    try {
        // 1. Count incidents by type
        const incidentsByType = await Incident.aggregate([
            { $group: { _id: '$type', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // 2. Count incidents by severity
        const incidentsBySeverity = await Incident.aggregate([
            { $group: { _id: '$severity', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // 3. Overall Incident Status counts
        const incidentsByStatus = await Incident.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // 4. Department resource usage (grouping resources by status)
        const resourceUsage = await Resource.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                incidentsByType,
                incidentsBySeverity,
                incidentsByStatus,
                resourceUsage
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const Resource = require('../models/Resource');

// @desc    Get resources by department_id
// @route   GET /api/resources/:department_id
exports.getResourcesByDepartment = async (req, res) => {
    try {
        const resources = await Resource.find({ department_id: req.params.department_id });
        res.status(200).json({ success: true, count: resources.length, data: resources });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update resource status
// @route   PUT /api/resources/update
exports.updateResourceStatus = async (req, res) => {
    try {
        const { resource_id, status } = req.body;

        if (!resource_id || !status) {
            return res.status(400).json({ success: false, error: 'Please provide resource_id and status' });
        }

        const resource = await Resource.findByIdAndUpdate(
            resource_id,
            { status },
            { new: true, runValidators: true }
        );

        if (!resource) {
            return res.status(404).json({ success: false, error: 'Resource not found' });
        }

        res.status(200).json({ success: true, data: resource });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

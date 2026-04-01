const ResponseUnit = require('../models/ResponseUnit');

// @desc    Get available units
// @route   GET /api/units/available
exports.getAvailableUnits = async (req, res) => {
    try {
        // Queries all units with Available status
        const units = await ResponseUnit.find({ status: 'Available' }).populate('department_id', 'name type');
        res.status(200).json({ success: true, count: units.length, data: units });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update unit status
// @route   PUT /api/units/status
exports.updateUnitStatus = async (req, res) => {
    try {
        const { unit_id, status } = req.body;

        if (!unit_id || !status) {
            return res.status(400).json({ success: false, error: 'Please provide unit_id and status' });
        }

        const unit = await ResponseUnit.findByIdAndUpdate(
            unit_id,
            { status },
            { new: true, runValidators: true }
        );

        if (!unit) {
            return res.status(404).json({ success: false, error: 'Unit not found' });
        }

        res.status(200).json({ success: true, data: unit });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

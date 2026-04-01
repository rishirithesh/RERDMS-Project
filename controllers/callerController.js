const Caller = require('../models/Caller');

// @desc    Create a new caller
// @route   POST /api/callers
exports.createCaller = async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        // Data validation
        if (!name || !phone) {
            return res.status(400).json({ success: false, error: 'Please provide name and phone' });
        }

        const caller = await Caller.create({ name, phone, address });
        res.status(201).json({ success: true, data: caller });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get caller by ID
// @route   GET /api/callers/:id
exports.getCaller = async (req, res) => {
    try {
        const caller = await Caller.findById(req.params.id);
        if (!caller) {
            return res.status(404).json({ success: false, error: 'Caller not found' });
        }
        res.status(200).json({ success: true, data: caller });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

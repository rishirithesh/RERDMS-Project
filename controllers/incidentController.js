const Incident = require('../models/Incident');
const ResponseUnit = require('../models/ResponseUnit');

// @desc    Create new incident
// @route   POST /api/incidents
exports.createIncident = async (req, res) => {
    try {
        const { type, location, severity, caller } = req.body;

        // Data validation
        if (!type || !location || !severity || !caller) {
            return res.status(400).json({ success: false, error: 'Please provide all required fields' });
        }

        const incident = await Incident.create({
            type, location, severity, caller, status: 'Pending'
        });

        res.status(201).json({ success: true, data: incident });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Fetch an incident
// @route   GET /api/incidents/:id
exports.getIncident = async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) {
            return res.status(404).json({ success: false, error: 'Incident not found' });
        }
        res.status(200).json({ success: true, data: incident });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get active incidents
// @route   GET /api/incidents/active
exports.getActiveIncidents = async (req, res) => {
    try {
        // Uses the index on { status: 1 }
        const activeStatuses = ['Pending', 'Units Assigned', 'In Progress'];
        const incidents = await Incident.find({ status: { $in: activeStatuses } }).sort({ date_time: -1 });
        res.status(200).json({ success: true, count: incidents.length, data: incidents });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update incident status
// @route   PUT /api/incidents/:id/status
exports.updateIncidentStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!status) return res.status(400).json({ success: false, error: 'Status is required' });

        const incident = await Incident.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!incident) return res.status(404).json({ success: false, error: 'Incident not found' });

        res.status(200).json({ success: true, data: incident });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Assign unit to incident
// @route   POST /api/incidents/assign-unit
exports.assignUnit = async (req, res) => {
    try {
        const { incident_id, unit_id, unit_type } = req.body;

        // Demonstrate ATOMIC UPDATE combining both updates securely
        // In production, we'd use a transaction if updating multiple distinct collections
        const session = await Incident.startSession();
        session.startTransaction();

        const incident = await Incident.findOneAndUpdate(
            { _id: incident_id },
            {
                $push: {
                    assigned_units: { unit_id, unit_type, status: 'Dispatched' }
                },
                $set: { status: 'Units Assigned' }
            },
            { new: true, session }
        );

        if (!incident) {
            await session.abortTransaction();
            return res.status(404).json({ success: false, error: 'Incident not found' });
        }

        // Update the unit's global status atomically
        await ResponseUnit.findByIdAndUpdate(unit_id, { status: 'Dispatched' }, { session });

        await session.commitTransaction();
        session.endSession();

        res.status(200).json({ success: true, data: incident });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Fetch assigned units for an incident
// @route   GET /api/incidents/:id/units
exports.getAssignedUnits = async (req, res) => {
    try {
        const incident = await Incident.findById(req.params.id);
        if (!incident) return res.status(404).json({ success: false, error: 'Incident not found' });

        res.status(200).json({ success: true, data: incident.assigned_units });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

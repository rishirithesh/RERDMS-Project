const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, required: true }, // e.g., 'Ambulance', 'Firetruck'
    status: { type: String, enum: ['Available', 'In Use', 'Maintenance'], default: 'Available' },
    department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Resource', ResourceSchema);

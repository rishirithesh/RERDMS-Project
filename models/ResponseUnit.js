const mongoose = require('mongoose');

const ResponseUnitSchema = new mongoose.Schema({
    name: { type: String, required: true }, // e.g. "Squad A"
    type: { type: String, required: true }, // e.g., "Medical Team"
    status: { type: String, enum: ['Available', 'Dispatched', 'On Scene', 'Returning', 'Unavailable'], default: 'Available' },
    department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    // References
    resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
    responders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Responder' }]
}, { timestamps: true });

module.exports = mongoose.model('ResponseUnit', ResponseUnitSchema);

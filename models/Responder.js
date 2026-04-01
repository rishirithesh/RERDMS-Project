const mongoose = require('mongoose');

const ResponderSchema = new mongoose.Schema({
    name: { type: String, required: true },
    role: { type: String, required: true }, // e.g., 'Paramedic', 'Firefighter'
    status: { type: String, enum: ['Available', 'On Duty', 'Off Duty'], default: 'Available' },
    department_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Responder', ResponderSchema);

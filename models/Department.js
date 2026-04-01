const mongoose = require('mongoose');

const DepartmentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['Police', 'Fire', 'Medical', 'Rescue'] },
    contact_number: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Department', DepartmentSchema);

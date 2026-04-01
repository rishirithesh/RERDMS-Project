const mongoose = require('mongoose');

// Embedded Assigned Unit Schema
const AssignedUnitSchema = new mongoose.Schema({
    unit_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ResponseUnit', required: true },
    unit_type: { type: String, required: true },
    status: { type: String, enum: ['Dispatched', 'On Route', 'On Scene', 'Completed'], default: 'Dispatched' },
    assigned_time: { type: Date, default: Date.now }
}, { _id: false }); // Prevents creating a separate _id for the subdocument list item

// Embedded Caller Schema
const EmbeddedCallerSchema = new mongoose.Schema({
    caller_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Caller', required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String }
}, { _id: false });

const IncidentSchema = new mongoose.Schema({
    type: { type: String, required: true, enum: ['Fire', 'Medical Emergency', 'Accident', 'Crime', 'Natural Disaster'] },
    location: { type: String, required: true },
    severity: { type: String, required: true, enum: ['Low', 'Medium', 'High', 'Critical'] },
    status: { type: String, required: true, enum: ['Pending', 'Units Assigned', 'In Progress', 'Resolved', 'Closed'], default: 'Pending' },
    date_time: { type: Date, default: Date.now },
    caller: { type: EmbeddedCallerSchema, required: true }, // Embedded document
    assigned_units: [AssignedUnitSchema] // Embedded subdocument array
}, { timestamps: true });

// VERY IMPORTANT FOR DEMO: Implementing Indexes
IncidentSchema.index({ location: 1 }); // Optimize geospatial or location-based queries
IncidentSchema.index({ date_time: -1 }); // Optimize sorting by most recent
IncidentSchema.index({ status: 1 }); // Optimize filtering by active incidents

// Sharding representation (MongoDB uses hash or range based shards)
// In a real production system we would ensure incident_id is the shard key.
// While not runnable in standard Mongoose without a sharded cluster, we document it:
// IncidentSchema.index({ _id: 'hashed' }); 

module.exports = mongoose.model('Incident', IncidentSchema);

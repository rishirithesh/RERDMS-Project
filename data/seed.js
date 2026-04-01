const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Load Models
const Department = require('../models/Department');
const Resource = require('../models/Resource');
const Responder = require('../models/Responder');
const ResponseUnit = require('../models/ResponseUnit');
const Caller = require('../models/Caller');
const Incident = require('../models/Incident');

const seedData = async () => {
    try {
        // Connect DB
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/rerdms_demo');
        console.log('MongoDB Connected for seeding...');

        // Clear DB
        await Department.deleteMany();
        await Resource.deleteMany();
        await Responder.deleteMany();
        await ResponseUnit.deleteMany();
        await Caller.deleteMany();
        await Incident.deleteMany();

        console.log('Database Cleared...');

        // 1. Create Departments
        const fireDept = await Department.create({ name: 'Central Fire Dept', type: 'Fire', contact_number: '911-F' });
        const medDept = await Department.create({ name: 'City Hospital EMS', type: 'Medical', contact_number: '911-M' });
        const policeDept = await Department.create({ name: 'Precinct 99', type: 'Police', contact_number: '911-P' });

        // 2. Create Resources
        const firetruck = await Resource.create({ name: 'Engine 42', type: 'Firetruck', department_id: fireDept._id });
        const ambulance = await Resource.create({ name: 'Ambulance 7', type: 'Ambulance', department_id: medDept._id });
        const squadCar = await Resource.create({ name: 'Patrol 101', type: 'Police Car', department_id: policeDept._id });

        // 3. Create Responders
        const firefighter = await Responder.create({ name: 'John Doe', role: 'Firefighter', department_id: fireDept._id });
        const paramedic = await Responder.create({ name: 'Jane Smith', role: 'Paramedic', department_id: medDept._id });
        const officer = await Responder.create({ name: 'Jim Gordon', role: 'Officer', department_id: policeDept._id });

        // 4. Create Response Units (combining resources and responders)
        await ResponseUnit.create({
            name: 'Fire Squad Alpha',
            type: 'Fire & Rescue',
            department_id: fireDept._id,
            resources: [firetruck._id],
            responders: [firefighter._id],
            status: 'Available'
        });

        await ResponseUnit.create({
            name: 'Medivac Team 1',
            type: 'Medical Team',
            department_id: medDept._id,
            resources: [ambulance._id],
            responders: [paramedic._id],
            status: 'Available'
        });

        await ResponseUnit.create({
            name: 'Police Patrol Unit',
            type: 'Law Enforcement',
            department_id: policeDept._id,
            resources: [squadCar._id],
            responders: [officer._id],
            status: 'Available'
        });

        console.log('Sample Data Seeded Successfully!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();

const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // For the demo we use a local MongoDB instance or URI from .env
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/rerdms_demo', {
            // Configuration for Mongoose 6+ doesn't need useNewUrlParser/useUnifiedTopology
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Error connection to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;

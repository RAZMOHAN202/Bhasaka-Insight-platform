const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn('MONGO_URI is not configured; MongoDB connection skipped');
    return null;
  }

  try {
    const connection = await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
    return connection;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    return null;
  }
};

module.exports = connectDB;

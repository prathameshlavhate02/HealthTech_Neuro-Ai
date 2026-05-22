const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('\n⚠️  [WARNING] MONGODB_URI is not defined in environment variables.');
    console.warn('⚠️  MediScan AI will run in LOCAL JSON MOCK DATABASE MODE.');
    global.dbFallback = true;
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });
    console.log(`\n✅ MongoDB Connected: ${conn.connection.host}`);
    global.dbFallback = false;
    isConnected = true;
    return true;
  } catch (err) {
    console.log(err);
    console.error(`\n❌ MongoDB Connection Error: ${err.message}`);
    console.warn('⚠️  MediScan AI is falling back to LOCAL JSON MOCK DATABASE MODE.');
    global.dbFallback = true;
    return false;
  }
};

module.exports = { connectDB };

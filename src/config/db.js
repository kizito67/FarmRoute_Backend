const mongoose = require("mongoose");

const normalizeMongoUri = (uri) => {
  if (!uri) throw new Error("MONGO_URI is not configured");

  // Prevent a URI like .../farmroute/?retryWrites=true from creating
  // the invalid database name "farmroute/".
  return uri.replace(/\/(?=\?)/, "");
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(normalizeMongoUri(process.env.MONGO_URI));
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1); // no point running a server that can't reach the DB
  }
};

module.exports = connectDB;


const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from environment variables");
    }

    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );

    console.log("=================================");
    console.log("MongoDB Connected Successfully");
    console.log(`Host: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);
    console.log("=================================");

  } catch (error) {
    console.error("=================================");
    console.error("MongoDB Connection Failed!");
    console.error("Reason:", error.message);
    console.error("=================================");

    throw error;
  }
};

module.exports = connectDB;


const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Database connection
const connectDB = require("./config/db");

// Routes
const serverRoutes = require("./routes/serverRoutes");
const metricRoutes = require("./routes/metricRoutes");
const eventRoutes = require("./routes/eventRoutes");
const activeDirectoryRoutes = require("./routes/activeDirectoryRoutes");
const adActionRoutes = require("./routes/adActionRoutes");

const app = express();

// ======================================================
// MIDDLEWARE
// ======================================================

// Allow frontend requests
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

// Increase JSON payload limit for Windows Event Logs
app.use(express.json({ limit: "2mb" }));
app.use("/api/active-directory", activeDirectoryRoutes);
app.use("/api/ad-actions", adActionRoutes);
// ======================================================
// HEALTH CHECK ROUTES
// ======================================================

// Root route
app.get("/", (req, res) => {
  res.send("Enterprise Monitoring Platform API is running!");
});

// Application and database health
app.get("/api/health", (req, res) => {
  const dbStatus = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    application: "Enterprise Monitoring Platform",
    server: "Running",
    database: dbStatus === 1 ? "Connected" : "Disconnected",
    timestamp: new Date(),
  });
});

// ======================================================
// API ROUTES
// ======================================================

// Infrastructure server management
app.use("/api/servers", serverRoutes);

// System metrics collection
app.use("/api/metrics", metricRoutes);

// Windows Event Log collection
app.use("/api/events", eventRoutes);

// ======================================================
// SERVER STARTUP
// ======================================================

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log("========================================");
      console.log(" InfraGuard Backend Started Successfully");
      console.log("========================================");
      console.log(`Server running on port ${PORT}`);
      console.log("MongoDB connection established");
      console.log("Metrics API: /api/metrics");
      console.log("Events API: /api/events");
      console.log("Servers API: /api/servers");
      console.log("Health API: /api/health");
      console.log("JSON payload limit: 2 MB");
      console.log("========================================");
    });

  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
};

startServer();


const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded incident images
app.use("/uploads", express.static("uploads"));

// Test route
app.get("/", (req, res) => {
  res.send("RoadGuard AI Backend is running successfully!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RoadGuard AI API is working!",
  });
});

// Authentication routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// Incident routes
const incidentRoutes = require("./routes/incidents");
app.use("/api/incidents", incidentRoutes);

// Responder routes
const responderRoutes = require("./routes/responders");
app.use("/api/responders", responderRoutes);

// AI Detection routes
const aiDetectionRoutes = require("./routes/aiDetection");
app.use("/api/ai", aiDetectionRoutes);

// Connect MongoDB
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(
        `RoadGuard AI server running on http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

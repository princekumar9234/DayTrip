const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("⚠️  MongoDB Connection Error:", error.message);
    console.log("📝 Server will continue running without database...");
  }
};

connectDB();

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/translate", require("./routes/translateRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "DayTrip API is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

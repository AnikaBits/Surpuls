// Main server file
// Starts the server and connects all routes to MongoDB

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// All route files
const authRoutes = require("./routes/auth");
const donationRoutes = require("./routes/donations");
const moneyDonationRoutes = require("./routes/moneyDonations");
const complaintRoutes = require("./routes/complaints");
const messageRoutes = require("./routes/messages");
const uploadRoutes = require("./routes/upload");

const app = express();

app.use(cors());
app.use(express.json());

// Connect each route to its address
app.use("/api/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/money-donations", moneyDonationRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/upload", uploadRoutes);

// Uploaded food photos are opened through this address
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Test route to check if the server is running
app.get("/", (req, res) => {
  res.send("FoodShare server is running");
});

// Connect to MongoDB, then start the server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port " + (process.env.PORT || 5000));
    });
  })
  .catch((err) => {
    console.log("MongoDB connection failed:", err.message);
  });

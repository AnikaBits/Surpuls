// Routes for money donations
// This file handles all money donation requests coming from the frontend

const express = require("express");
const router = express.Router();
const MoneyDonation = require("../models/MoneyDonation");

// Get all money donations, newest first
router.get("/", async (req, res) => {
  try {
    const payments = await MoneyDonation.find().sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: "Could not load money donations." });
  }
});

// Create a new money donation
router.post("/", async (req, res) => {
  try {
    const payment = new MoneyDonation(req.body);
    await payment.save();
    res.status(201).json(payment);
  } catch (err) {
    res.status(400).json({ message: "Could not save money donation." });
  }
});

// Delete a money donation
router.delete("/:id", async (req, res) => {
  try {
    const payment = await MoneyDonation.findByIdAndDelete(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: "Money donation not found." });
    }
    res.json({ message: "Money donation deleted." });
  } catch (err) {
    res.status(500).json({ message: "Could not delete money donation." });
  }
});

module.exports = router;

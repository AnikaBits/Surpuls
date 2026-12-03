// Routes for food donations
// This file handles all donation requests coming from the frontend

const express = require("express");
const router = express.Router();
const Donation = require("../models/Donation");

// Get all donations, newest first
router.get("/", async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    res.status(500).json({ message: "Could not load donations." });
  }
});

// Get one donation by its id
router.get("/:id", async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: "Donation not found." });
    }
    res.json(donation);
  } catch (err) {
    res.status(500).json({ message: "Could not load donation." });
  }
});

// Create a new donation (when a donor posts food)
router.post("/", async (req, res) => {
  try {
    const donation = new Donation(req.body);
    await donation.save();
    res.status(201).json(donation);
  } catch (err) {
    res.status(400).json({ message: "Could not save donation." });
  }
});

// Update a donation
// Used for: request, approve, reject, donor confirm, pickup,
// on the way, deliver, distribution log, rating
router.patch("/:id", async (req, res) => {
  try {
    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!donation) {
      return res.status(404).json({ message: "Donation not found." });
    }
    res.json(donation);
  } catch (err) {
    res.status(400).json({ message: "Could not update donation." });
  }
});

// Delete a donation
router.delete("/:id", async (req, res) => {
  try {
    const donation = await Donation.findByIdAndDelete(req.params.id);
    if (!donation) {
      return res.status(404).json({ message: "Donation not found." });
    }
    res.json({ message: "Donation deleted." });
  } catch (err) {
    res.status(500).json({ message: "Could not delete donation." });
  }
});

module.exports = router;

// Routes for complaints
// This file handles all complaint requests coming from the frontend

const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");

// Get all complaints, newest first
router.get("/", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: "Could not load complaints." });
  }
});

// Create a new complaint (donor or NGO files it)
router.post("/", async (req, res) => {
  try {
    const complaint = new Complaint(req.body);
    await complaint.save();
    res.status(201).json(complaint);
  } catch (err) {
    res.status(400).json({ message: "Could not save complaint." });
  }
});

// Update a complaint (admin marks it as resolved)
router.patch("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }
    res.json(complaint);
  } catch (err) {
    res.status(400).json({ message: "Could not update complaint." });
  }
});

// Delete a complaint
router.delete("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }
    res.json({ message: "Complaint deleted." });
  } catch (err) {
    res.status(500).json({ message: "Could not delete complaint." });
  }
});

module.exports = router;

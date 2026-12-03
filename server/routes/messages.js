// Routes for messages
// This file handles all message requests coming from the frontend

const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// Get all messages, newest first.
// With ?userId=, only messages where the user is the sender or the receiver.
router.get("/", async (req, res) => {
  try {
    const { userId } = req.query;

    let messages;
    if (userId) {
      messages = await Message.find({
        $or: [{ senderId: userId }, { receiverId: userId }],
      }).sort({ createdAt: -1 });
    } else {
      messages = await Message.find().sort({ createdAt: -1 });
    }

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Could not load messages." });
  }
});

// Create a new message (admin sends one, or a user replies)
router.post("/", async (req, res) => {
  try {
    const message = new Message(req.body);
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(400).json({ message: "Could not save message." });
  }
});

// Update a message (mark it as read)
router.patch("/:id", async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: req.body.isRead },
      { new: true, runValidators: true }
    );
    if (!message) {
      return res.status(404).json({ message: "Message not found." });
    }
    res.json(message);
  } catch (err) {
    res.status(400).json({ message: "Could not update message." });
  }
});

// Delete a message
router.delete("/:id", async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ message: "Message not found." });
    }
    res.json({ message: "Message deleted." });
  } catch (err) {
    res.status(500).json({ message: "Could not delete message." });
  }
});

module.exports = router;

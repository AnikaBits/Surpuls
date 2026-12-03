// Upload route: lets a donor attach a food photo
// The photo file is saved on the server, and its link is returned.
// The frontend saves that link as the donation's foodImage.

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Folder where uploaded photos are saved (created if missing)
const uploadFolder = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

// Save the file on the server with a unique name
const storage = multer.diskStorage({
  destination: uploadFolder,
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

// Only image files, max 5 MB
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

// POST /api/upload — one image file in the "image" field
router.post("/", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image file received." });
  }

  // Link to the saved photo (server.js serves the uploads folder)
  const url = `http://localhost:5000/uploads/${req.file.filename}`;
  res.json({ url });
});

// If multer rejects a file (wrong type, too big), send a simple message
router.use((err, req, res, next) => {
  res.status(400).json({ message: err.message || "Upload failed." });
});

module.exports = router;

// Model for complaints
// One document = one complaint filed by a donor or NGO

const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    // The id of the user who filed the complaint
    userId: { type: String, required: true },
    // Name of the user who filed it (shown to the admin)
    from: { type: String, required: true },
    // What the complaint is about
    subject: { type: String, required: true },
    // Details of the complaint
    message: { type: String, default: "" },
    // open or resolved
    status: { type: String, enum: ["open", "resolved"], default: "open" },
    // Date the complaint was filed (YYYY-MM-DD)
    date: {
      type: String,
      default: () => new Date().toISOString().split("T")[0],
    },
  },
  { timestamps: true }
);

// Send `id` (string) to the frontend instead of `_id`
complaintSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Complaint", complaintSchema);

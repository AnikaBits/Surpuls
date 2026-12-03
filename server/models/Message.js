// Model for messages
// One document = one message sent by the admin to a user, or a reply back

const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    // The id of the user who sent the message
    senderId: { type: String, required: true },
    // Name of the sender (shown to the receiver)
    senderName: { type: String, default: "" },
    // Role of the sender (admin, donor or ngo)
    senderRole: { type: String, default: "" },
    // The id of the user who receives the message
    receiverId: { type: String, required: true },
    // Name of the receiver
    receiverName: { type: String, default: "" },
    // What the message is about
    subject: { type: String, default: "" },
    // The message text
    message: { type: String, required: true },
    // Has the receiver read it yet
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Send `id` (string) to the frontend instead of `_id`
messageSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Message", messageSchema);

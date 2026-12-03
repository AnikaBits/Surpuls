// Model for money donations
// One document = one money donation (bKash, Nagad, Rocket, Card)

const mongoose = require("mongoose");

const moneyDonationSchema = new mongoose.Schema(
  {
    // The user who donated the money
    donorId: { type: String, required: true },
    // Amount in BDT
    amount: { type: Number, required: true },
    // Payment method: bKash, Nagad, Rocket or Card
    method: { type: String, required: true },
    // When the donation was made
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Send `id` (string) to the frontend instead of `_id`
moneyDonationSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("MoneyDonation", moneyDonationSchema);

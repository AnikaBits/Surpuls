// Model for food donations
// One document = one food donation posted by a donor

const mongoose = require("mongoose");

// One food item inside a donation (name + quantity)
const foodItemSchema = new mongoose.Schema(
  {
    name: String,
    quantity: String,
  },
  { _id: false }
);

// Distribution details, filled in by the NGO after delivery
const distributionSchema = new mongoose.Schema(
  {
    area: String,
    estimatedPeopleHelped: Number,
    date: String,
  },
  { _id: false }
);

const donationSchema = new mongoose.Schema(
  {
    // The donor who posted this food
    donorId: { type: String, required: true },
    // The food items in this donation
    foodItems: [foodItemSchema],
    // Total amount, e.g. "20 meals"
    totalQuantity: String,
    // Cooked Meal, Bakery, Fruits, Snacks or Other
    category: { type: String, default: "Cooked Meal" },
    preparationTime: String,
    expiryTime: String,
    pickupLocation: String,
    pickupTimeWindow: String,
    description: String,
    // Photo of the food (optional). A link, or an uploaded photo.
    foodImage: String,
    // Where this donation is in its journey
    status: {
      type: String,
      enum: [
        "available",
        "requested",
        "approved",
        "picked_up",
        "on_the_way",
        "delivered",
      ],
      default: "available",
    },
    // The NGO that asked for this food (null until requested)
    requestedBy: { type: String, default: null },
    // When the donor confirmed they handed over the food
    donorConfirmedAt: { type: Date, default: null },
    // When the volunteer collected the food
    pickedUpAt: { type: Date, default: null },
    // When the food was delivered
    deliveredAt: { type: Date, default: null },
    // Distribution record, saved on the donation itself
    distribution: { type: distributionSchema, default: null },
    // Star rating from the NGO, 1 to 5
    rating: { type: Number, default: null },
  },
  { timestamps: true }
);

// Send `id` (string) to the frontend instead of `_id`
donationSchema.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Donation", donationSchema);

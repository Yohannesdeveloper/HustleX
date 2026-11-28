const mongoose = require("mongoose");

const paymentTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
      index: true,
    },
    transactionRef: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    gateway: {
      type: String,
      default: "melapays",
      index: true,
    },
    paymentMethod: {
      type: String,
      default: "melapays",
    },
    paymentChannel: {
      type: String, // telebirr, cbebirr, card, etc.
      default: "telebirr",
    },
    planId: {
      type: String,
      required: true,
    },
    planName: String,
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "ETB",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "cancelled"],
      default: "pending",
      index: true,
    },
    mode: {
      type: String,
      enum: ["test", "live"],
      default: "test",
    },
    publicKey: String,
    customerInfo: {
      name: String,
      email: String,
      phone: String,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    paidAt: Date,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("PaymentTransaction", paymentTransactionSchema);

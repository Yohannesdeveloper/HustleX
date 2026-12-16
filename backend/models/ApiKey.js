const mongoose = require("mongoose");

const apiKeySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  label: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  keyHash: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  prefix: {
    type: String,
    required: true,
  },
  lastFour: {
    type: String,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastUsedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("ApiKey", apiKeySchema);

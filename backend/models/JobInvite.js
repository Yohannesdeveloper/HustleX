const mongoose = require("mongoose");

const jobInviteSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending",
    },
    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

jobInviteSchema.index({ job: 1, freelancer: 1 }, { unique: true });
jobInviteSchema.index({ freelancer: 1, status: 1, createdAt: -1 });
jobInviteSchema.index({ client: 1, job: 1 });

module.exports = mongoose.model("JobInvite", jobInviteSchema);

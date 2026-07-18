// modules/auth/otpCallLog.model.js
const mongoose = require("mongoose");

const otpCallLogSchema = new mongoose.Schema(
  {
    callId: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    email: { type: String, required: true }, // to know who to email if the call fails
    status: {
      type: String,
      enum: ["QUEUED", "ANSWERED", "BUSY", "FAILED", "NOANSWER", "UNAVAILABLE"],
      default: "QUEUED",
    },
    purpose: { type: String, enum: ["register", "reset"], required: true },
    duration: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("OtpCallLog", otpCallLogSchema);

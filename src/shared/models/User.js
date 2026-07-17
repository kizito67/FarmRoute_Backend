const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true }, // store the hash, never plain text
    role: { type: String, enum: ["farmer", "trader"], required: true },
    location: {
      lga: { type: String, required: true },
      state: { type: String, default: "Kano" },
    },
    produceType: { type: String }, // relevant for farmers, optional otherwise
    profilePhoto: { type: String },
    isVerified: { type: Boolean, default: false }, // flips true after OTP verification
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

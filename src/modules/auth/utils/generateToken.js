const jwt = require("jsonwebtoken");

const generateAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRY,
  });

const generateRefreshToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRY,
  });

const generateResetToken = (user) =>
  jwt.sign(
    { id: user._id, purpose: "password-reset" },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "10m" }
  );

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateResetToken,
};

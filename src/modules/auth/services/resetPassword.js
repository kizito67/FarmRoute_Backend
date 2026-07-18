const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../../user/models/User");
const redisClient = require("../../../config/redis");
const ApiError = require("../../../utils/errorResponse");

const resetPassword = async ({ token, password }) => {
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired reset token");
  }
  if (decoded.purpose !== "password-reset") {
    throw new ApiError(401, "Invalid token purpose");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.findByIdAndUpdate(decoded.id, {
    password: hashedPassword,
  });
  if (!user) throw new ApiError(404, "User not found");

  // security: invalidate every existing session after a password reset
  const keys = await redisClient.keys(`refresh:${user._id}:*`);
  if (keys.length) await redisClient.del(...keys);

  return { message: "Password reset successful" };
};

module.exports = resetPassword;

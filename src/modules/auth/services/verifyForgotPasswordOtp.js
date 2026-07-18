const User = require("../../user/models/User");
const redisClient = require("../../../config/redis");
const { generateResetToken } = require("../utils/generateToken");
const ApiError = require("../../../utils/errorResponse");

const verifyForgotPasswordOtp = async ({ email, token }) => {
  const storedOtp = await redisClient.get(`otp:reset:${email}`);
  if (!storedOtp || storedOtp !== token) {
    throw new ApiError(400, "Invalid or expired OTP");
  }
  await redisClient.del(`otp:reset:${email}`);

  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "User not found");

  const resetToken = generateResetToken(user);
  return { resetToken };
};

module.exports = verifyForgotPasswordOtp;

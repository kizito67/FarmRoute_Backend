const User = require("../../user/models/User");
const redisClient = require("../../../config/redis");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");
const ApiError = require("../../../utils/errorResponse");

const verifyRegisterOtp = async ({ email, token }) => {
  const storedOtp = await redisClient.get(`otp:register:${email}`);
  if (!storedOtp || storedOtp !== token) {
    throw new ApiError(400, "Invalid or expired OTP");
  }
  await redisClient.del(`otp:register:${email}`);

  const user = await User.findOneAndUpdate(
    { email },
    { isVerified: true },
    { new: true }
  );
  if (!user) throw new ApiError(404, "User not found");

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await redisClient.set(
    `refresh:${user._id}:${refreshToken}`,
    "valid",
    "EX",
    7 * 24 * 60 * 60
  );

  return {
    accessToken,
    refreshToken,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  };
};

module.exports = verifyRegisterOtp;

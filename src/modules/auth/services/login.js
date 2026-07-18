const bcrypt = require("bcrypt");
const User = require("../../user/models/User");
const redisClient = require("../../../config/redis");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");
const ApiError = require("../../../utils/errorResponse");

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(401, "Invalid email or password");
  if (!user.isVerified) throw new ApiError(403, "Account not verified");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new ApiError(401, "Invalid email or password");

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

module.exports = loginUser

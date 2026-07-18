const jwt = require("jsonwebtoken");
const User = require("../../user/models/User");
const redisClient = require("../../../config/redis");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../../utils/generateToken");
const ApiError = require("../../../utils/errorResponse");

const refreshAccessToken = async (oldRefreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const stored = await redisClient.get(
    `refresh:${decoded.id}:${oldRefreshToken}`
  );
  if (!stored) throw new ApiError(401, "Refresh token not recognized");

  // rotate: delete old, issue new
  await redisClient.del(`refresh:${decoded.id}:${oldRefreshToken}`);
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(404, "User not found");

  const accessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  await redisClient.set(
    `refresh:${user._id}:${newRefreshToken}`,
    "valid",
    "EX",
    7 * 24 * 60 * 60
  );

  return { accessToken, refreshToken: newRefreshToken };
};

module.exports = refreshAccessToken;

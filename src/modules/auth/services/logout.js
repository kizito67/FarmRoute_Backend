const jwt = require("jsonwebtoken");
const redisClient = require("../../../config/redis");

const logout = async (refreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return; // already invalid/expired, nothing to clean up
  }
  await redisClient.del(`refresh:${decoded.id}:${refreshToken}`);
};

module.exports = logout;

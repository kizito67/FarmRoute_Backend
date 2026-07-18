const redisClient = require("../../../config/redis");

const logoutAll = async (userId) => {
  const keys = await redisClient.keys(`refresh:${userId}:*`);
  if (keys.length) await redisClient.del(...keys);
};

module.exports = logoutAll;

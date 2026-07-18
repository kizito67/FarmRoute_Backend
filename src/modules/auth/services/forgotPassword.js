const User = require("../../user/models/User");
const redisClient = require("../../../config/redis");
const generateOTP = require("../utils/generateOtp");
const sendOtp = require("../utils/authOtp");
const ApiError = require("../../../utils/errorResponse");

const OTP_TTL_SECONDS = 10 * 60;

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, "No account found with that email");

  const otp = generateOTP();
  await redisClient.set(`otp:reset:${email}`, otp, "EX", OTP_TTL_SECONDS);

  const { channelUsed } = await sendOtp({
    email,
    phone: user.phone,
    otp,
    preferredChannel: "email",
  });

  return { message: `Password reset OTP sent via ${channelUsed}` };
};

module.exports = forgotPassword;

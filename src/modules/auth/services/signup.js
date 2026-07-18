const bcrypt = require("bcrypt");
const redisClient = require("../../../config/redis");
const generateOTP = require("../utils/generateOtp");
const User = require("../../user/models/User");
const sendOtp = require("../utils/authOtp");
const ApiError = require("../../../utils/errorResponse");

const OTP_TTL_SECONDS = 10 * 60;

const registerUser = async (payload) => {
  const { email, phone, password, name, role, location, otpChannel } = payload;

  const hashedPassword = await bcrypt.hash(password, 10);
  let user = await User.findOne({ $or: [{ email }, { phone }] });

  if (user?.isVerified) {
    throw new ApiError(409, "Email or phone already registered");
  }

  if (user) {
    user.email = email;
    user.phone = phone;
    user.name = name;
    user.role = role;
    user.location = location;
    user.password = hashedPassword;
    await user.save();
  } else {
    user = await User.create({
      email,
      phone,
      name,
      role,
      location,
      password: hashedPassword,
      isVerified: false,
    });
  }

  const otp = generateOTP();
  await redisClient.set(`otp:register:${email}`, otp, "EX", OTP_TTL_SECONDS);

  const { channelUsed } = await sendOtp({
    email,
    phone,
    otp,
    preferredChannel: payload.otpChannel,
  });

  return {
    message: `OTP sent via ${channelUsed}`,
    user: { id: user._id, email: user.email, role: user.role },
  };
};

module.exports = registerUser;

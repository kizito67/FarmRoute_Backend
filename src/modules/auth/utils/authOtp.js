const sendOtpEmail = require("./resend");
const ApiError = require("../../../utils/errorResponse.js");
const sendVoiceOtp = require("./sendSMS.js");

const sendOtp = async ({ email, phone, otp, preferredChannel = "email" }) => {
  const trySendEmail = () => sendOtpEmail(email, otp);
  const trySendCall = () => sendVoiceOtp(phone, otp);

  const primary = preferredChannel === "voice" ? trySendCall : trySendEmail;
  const fallback = preferredChannel === "voice" ? trySendEmail : trySendCall;

  try {
    await primary();
    return { channelUsed: preferredChannel };
  } catch (primaryError) {
    console.error(
      `Primary OTP channel (${preferredChannel}) failed:`,
      primaryError.message
    );

    try {
      await fallback();
      return { channelUsed: preferredChannel === "voice" ? "email" : "voice" };
    } catch (fallbackError) {
      console.error("Fallback OTP channel also failed:", fallbackError.message);
      throw new ApiError(503, "Unable to send OTP via email or voice call");
    }
  }
};

module.exports = sendOtp;

const OtpCallLog = require("../models/OtpCallLog");
const { sendOtpEmail } = require("../utils/authOtp");
const redisClient = require("../../../config/redis");

const FAILURE_STATUSES = ["BUSY", "FAILED", "NOANSWER", "UNAVAILABLE"];

const handleVoiceOtpWebhook = async (payload) => {
  const { call_id, status, duration } = payload;

  const log = await OtpCallLog.findOneAndUpdate(
    { callId: call_id },
    { status, duration },
    { new: true }
  );

  if (!log) {
    console.error(`Webhook received for unknown call_id: ${call_id}`);
    return;
  }

  if (FAILURE_STATUSES.includes(status)) {
    const redisKey = `otp:${log.purpose === "register" ? "register" : "reset"}:${log.email}`;
    const otp = await redisClient.get(redisKey);

    if (otp) {
      // same OTP, new channel — no need to regenerate
      await sendOtpEmail(log.email, otp);
      console.log(`Call ${call_id} failed (${status}) — fell back to email for ${log.email}`);
    } else {
      console.error(`Call ${call_id} failed and OTP already expired — cannot fall back`);
    }
  }
};

module.exports = { handleVoiceOtpWebhook };
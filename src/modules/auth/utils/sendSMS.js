const ApiError = require("../../../utils/errorResponse");

const sendVoiceOtp = async (phone, otp) => {
  const response = await fetch(
    "https://api.voicepass.skurel.com/send-voice-otp",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.VOICEPASS_API_KEY}`,
      },
      body: JSON.stringify({ phone, otp }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new ApiError(
      response.status,
      errorData.message || "Voice OTP call failed to initiate"
    );
  }

  return response.json(); // { call_id, status, message }
};

module.exports = sendVoiceOtp;

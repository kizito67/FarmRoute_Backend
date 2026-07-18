const { handleVoiceOtpWebhook } = require("../services/otpCallLog");

const voiceOtpWebhookController = async (req, res, next) => {
  try {
    await handleVoiceOtpWebhook(req.body);
    // acknowledge receipt regardless of what happened internally —
    // the provider just needs a 200 so it doesn't retry
    return res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { voiceOtpWebhookController };

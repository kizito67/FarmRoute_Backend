const express = require("express");
const { voiceOtpWebhookController } = require("../controllers/otpCallLog");

const router = express.Router();

router.post("/webhooks/voice-otp", voiceOtpWebhookController);

module.exports = router;

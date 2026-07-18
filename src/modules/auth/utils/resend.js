const { Resend } = require("resend");

const resendUrl = process.env.RESEND_API_KEY;
const resend = new Resend(resendUrl);

const sendOtpEmail = async (to, otp) => {
  await resend.emails.send({
    from: "onboarding@resend.dev",
    to,
    subject: "Your FarmRoute Password Reset Code",
    html: `<p>Your OTP is <strong>${otp}</strong>. It expires in 10 minutes.</p>`,
  });
};

module.exports = sendOtpEmail;

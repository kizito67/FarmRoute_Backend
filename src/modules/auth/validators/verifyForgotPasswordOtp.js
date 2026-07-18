const joi = require("joi");
const ApiError = require("../../../utils/errorResponse");

const verifyForgotPasswordSchema = joi.object({
  email: joi.string().email().required(),
  token: joi.string().min(6).max(6).required(),
});

const validateVerifyForgotOtp = async (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return next(new ApiError(400, "Request body is empty or does not exist"));
  }
  try {
    const check = await verifyForgotPasswordSchema.validateAsync(req.body);
    req.body = check;
    return next();
  } catch (error) {
    const details = error?.details
      ? error.details.map((d) => d.message).join(", ")
      : error.message;
    return next(new ApiError(400, `OTP verification error: ${details}`));
  }
};

module.exports = validateVerifyForgotOtp;
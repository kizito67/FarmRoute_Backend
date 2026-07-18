const joi = require("joi");
const ApiError = require("../../../utils/errorResponse");

const passwordResetSchema = joi.object({
  token: joi.string().required(), // short-lived reset token, not the OTP
  password: joi.string().min(8).max(20).required(),
  confirmPassword: joi.string().valid(joi.ref("password")).required().messages({
    "any.only": "Confirm password must match password.",
  }),
});

const validateResetPassword = async (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return next(new ApiError(400, "Request body is empty"));
  }
  try {
    const reset = await passwordResetSchema.validateAsync(req.body);
    req.body = reset;
    return next();
  } catch (error) {
    const details = error?.details
      ? error.details.map((d) => d.message).join(", ")
      : error.message;
    return next(new ApiError(400, `Password reset error: ${details}`));
  }
};

module.exports = validateResetPassword;
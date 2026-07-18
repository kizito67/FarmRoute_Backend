const joi = require("joi");
const ApiError = require("../../../utils/errorResponse");

const phoneRegex = /^(?:\+234|0)\d{10}$/;

const signupSchema = joi.object({
  email: joi.string().email().required(),
  password: joi.string().min(8).max(20).required(),
  name: joi.string().min(2).max(50).required(),
  phone: joi.string().pattern(phoneRegex).required().messages({
    "string.pattern.base":
      "Phone number must be a valid format starting with 0 or +234 followed by 10 digits.",
  }),
  role: joi.string().valid("farmer", "trader").required().messages({
    "any.only": "Role must be either 'farmer' or 'trader'.",
  }),
  location: joi
    .object({
      state: joi.string().min(3).max(20).required(),
      lga: joi.string().min(2).max(20).required(),
    })
    .required(),
  otpChannel: joi.string().valid("email", "voice").default("email"),
});

const validateSignUpObj = async (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError(400, "Request body cannot be empty"));
    }
    const value = await signupSchema.validateAsync(req.body);
    req.body = value;
    return next();
  } catch (error) {
    const details = error?.details
      ? error.details.map((d) => d.message).join(", ")
      : error.message;
    return next(
      new ApiError(
        400,
        `Register Validation Error: ${details.replace(/[\\"]/gi, "")}`
      )
    );
  }
};

module.exports = validateSignUpObj;

const joi = require("joi");
const ApiError = require("../../../utils/errorResponse");

const loginSchema = joi.object({
  email: joi.string().email().required(),
  password: joi.string().min(1).required(),
});

const validateLoginObj = async (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(new ApiError(400, `Missing request body`));
    }
    const value = await loginSchema.validateAsync(req.body);
    req.body = value;
    return next();
  } catch (error) {
    const details = error?.details
      ? error.details.map((d) => d.message).join(", ")
      : error.message;
    return next(
      new ApiError(
        400,
        `Login Validation Error: ${details.replace(/[\\"]/gi, "")}`
      )
    );
  }
};

module.exports = validateLoginObj;

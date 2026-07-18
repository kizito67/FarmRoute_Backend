const ApiError = require("../utils/errorResponse");

function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.statusCode, message: err.message, details: err.details },
    });
  }

  console.error(err); // swap for a real logger later if you want
  return res.status(500).json({
    success: false,
    error: { code: 500, message: "Something went wrong" },
  });
}

module.exports = errorHandler;
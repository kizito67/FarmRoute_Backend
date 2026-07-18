const registerUser = require("./signup");
const verifyRegisterOtp = require("./verifyRegisterOtp");
const loginUser = require("./login");
const forgotPassword = require("./forgotPassword");
const verifyForgotPasswordOtp = require("./verifyForgotPasswordOtp");
const resetPassword = require("./resetPassword");
const refreshAccessToken = require("./refreshToken");
const logout = require("./logout");
const logoutAll = require("./logoutAll");

module.exports = {
  registerUser,
  verifyRegisterOtp,
  loginUser,
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPassword,
  refreshAccessToken,
  logout,
  logoutAll,
};

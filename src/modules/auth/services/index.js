module.exports = {
  ...require("./signup"),
  ...require("./verifyRegisterOtp"),
  ...require("./login"),
  ...require("./forgotPassword"),
  ...require("./verifyForgotPasswordOtp"),
  ...require("./resetPassword"),
  ...require("./refreshToken"),
  ...require("./logout"),
  ...require("./logoutAll"),
};

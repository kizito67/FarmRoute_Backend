const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../../../middleware/auth");

const validateSignUp = require("../validators/signup");
const validateLogin = require("../validators/login");
const validateResetPassword = require("../validators/resetPassword");
const validateForgotPassword = require("../validators/forgotpassword");
const validateVerifyRegisterOtp = require("../validators/verifyRegisterOtp");
const validateVerifyForgotOtp = require("../validators/verifyForgotPasswordOtp");

// -- Public routes: no auth middleware, user isn't logged in yet --
router.post("/signup", validateSignUp, authController.register);
router.post("/verify-register-otp", validateVerifyRegisterOtp, authController.verifyRegisterOtp);
router.post("/login", validateLogin, authController.login);
router.post("/refresh-token", authController.refreshToken);
router.post("/forgot-password",validateForgotPassword, authController.forgotPassword);
router.post("/verify-otp", validateVerifyForgotOtp, authController.verifyForgotPasswordOtp);
router.post("/reset-password", validateResetPassword, authController.resetPassword);
router.post("/logout", authController.logout);

// Protected: POST is the standard method. GET is supported temporarily for
// the existing Postman collection; both require a current access token.
router
  .route("/logout-all")
  .post(authMiddleware, authController.logoutAll)
  .get(authMiddleware, authController.logoutAll);

module.exports = router;

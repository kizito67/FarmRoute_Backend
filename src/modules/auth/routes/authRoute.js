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

// -- Protected: needs a valid access token, since it acts on the logged-in user's own sessions --
router.post("/logout-all", authMiddleware, authController.logoutAll);

module.exports = router;
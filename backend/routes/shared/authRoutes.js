const express = require("express");
const router = express.Router();
const {
  loginUser,
  verifyEmail,
  customerForgotPassword,
  customerVerifyCode,
  customerResetPassword,
} = require("../../controllers/auth/authController");

router.post("/login", loginUser);
router.post("/verifyEmail", verifyEmail);

router.post("/customer/send-OTP", customerForgotPassword);
router.post("/customer/verify-OTP", customerVerifyCode);
router.post("/customer/reset-password/:userId", customerResetPassword);

module.exports = router;

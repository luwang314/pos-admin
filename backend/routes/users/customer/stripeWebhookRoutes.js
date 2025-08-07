const express = require("express");
const router = express.Router();
const {
  handleStripeWebhook,
} = require("../../../controllers/users/customer/purchaseController");

// Stripe webhook endpoint
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  (req, res, next) => {
    // Log the raw body for debugging
    console.log("Raw body:", req.body);
    next();
  },
  handleStripeWebhook
);

module.exports = router;
 
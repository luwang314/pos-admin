const express = require("express");
const router = express.Router();
const subscriptionController = require("../../controllers/store/subscriptionController");
const { verifyUser } = require("../../middleware/authMiddleware");

// All subscription-related routes

// Trial subscription routes
router.post(
  "/trial/start",
  verifyUser("businessOwner"),
  subscriptionController.startTrial
);
router.get(
  "/trial/:storeID",
  verifyUser("businessOwner"),
  subscriptionController.getTrialDetails
);
router.delete(
  "/trial/:storeID",
  verifyUser("businessOwner"),
  subscriptionController.cancelTrial
);
router.post(
  "/trial/upgrade",
  verifyUser("businessOwner"),
  subscriptionController.upgradeToPaid
);

// Subscription upgrade routes (no auth required as they use tokens)
router.post("/verify-upgrade-token", subscriptionController.verifyUpgradeToken);
router.post("/complete-upgrade", subscriptionController.completeUpgrade);
router.get(
  "/plan-features/:subscriptionID",
  subscriptionController.getPlanFeatures
);
router.post("/complete-upgrade", subscriptionController.completeUpgrade);
router.post("/premium-upgrade", subscriptionController.completePremiumUpgrade);

// Admin/testing routes for trial subscriptions
router.post(
  "/trial/process-notifications",
  verifyUser("businessOwner"),
  subscriptionController.triggerNotificationProcessing
);
router.post(
  "/trial/cleanup",
  verifyUser("businessOwner"),
  subscriptionController.triggerCleanup
);
router.post(
  "/trial/force-cleanup",
  verifyUser("businessOwner"),
  subscriptionController.forceCleanupAllExpiredTrials
);

module.exports = router;

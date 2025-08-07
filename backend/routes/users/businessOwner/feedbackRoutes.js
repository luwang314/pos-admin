const express = require("express");
const router = express.Router();
const { verifyUser } = require("../../../middleware/authMiddleware");
const feedbackController = require("../../../controllers/users/businessOwner/feedbackController");

// Protected route - only business owners can create feedback
router.post(
  "/",
  verifyUser("businessOwner"),
  feedbackController.createFeedback
);

// Protected route - only business owners can delete
router.delete(
  "/:id",
  verifyUser("superAdmin"),
  feedbackController.deleteFeedback
);

router.get("/", verifyUser("superAdmin"), feedbackController.getAllFeedbacks);

// Add this route in feedbackRoutes.js
router.get("/count", feedbackController.getFeedbackCount);

module.exports = router;

const express = require("express");
const router = express.Router();
const { uploadMultiple } = require("../../../config/multer");
const { verifyUser } = require("../../../middleware/authMiddleware");

const {
  forgotPassword,
  verifyCode,
  resetPassword,
} = require("../../../controllers/auth/authController");
const {
  registerBusinessOwner,
  getBusinessOwnerStats,
  getStoreById,
  updateStoreStatus,
} = require("../../../controllers/users/businessOwner/businessOwnerController");

// Business Owner Registration route
router.post(
  "/register",
  uploadMultiple(["cidFront", "cidBack"], 1), // Expecting CID front and back images
  registerBusinessOwner
);

// Business Owner Stats route
router.get(
  "/stats",
  // verifyUser("businessOwner"), // Protect this route
  getBusinessOwnerStats
);

router.get(
  "/getStore/:storeId",
  verifyUser(["businessOwner", "salesPerson", "superAdmin"]), // Adjust roles as needed
  getStoreById
);

router.patch(
  "/updateStatus/:id",
  verifyUser(["superAdmin"]), // Only superAdmin can update status
  updateStoreStatus
);

router.post("/send-OTP", forgotPassword);
router.post("/verify-OTP", verifyCode);
router.post("/reset-password/:userId", resetPassword);

module.exports = router;

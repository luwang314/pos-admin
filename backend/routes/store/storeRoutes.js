const express = require("express");
const router = express.Router();
const { verifyUser } = require("../../middleware/authMiddleware");
const storeController = require("../../controllers/store/storeController");
const { uploadMultiple } = require("../../config/multer");

// Only business owners can add a store
router.post(
  "/add",
  verifyUser("businessOwner"),
  uploadMultiple(["logo", "licenseImage"], 1),
  storeController.addStore
);

// Get stores for business owners
router.get(
  "/getStores",
  verifyUser("businessOwner"),
  storeController.getStores
);

// Get store by ID - accessible by both business owners and salespersons
router.get(
  "/getStore/:storeId",
  verifyUser(["businessOwner", "salesPerson"]),
  storeController.getStoreById
);

// Get store for salesperson
router.get(
  "/getSalespersonStore",
  verifyUser("salesPerson"),
  storeController.getSalespersonStore
);
router.get(
  "/stats",
  // verifyUser("superAdmin"), // Only superadmin can access
  storeController.getStoreStats
);

module.exports = router;

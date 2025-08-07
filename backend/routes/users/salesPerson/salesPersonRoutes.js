const express = require("express");
const router = express.Router();
const { uploadSingle } = require("../../../config/multer");
const salesPersonController = require("../../../controllers/users/salesPerson/salesPersonController");
const {
  checkSalespersonLimit,
} = require("../../../middleware/subscriptionMiddleware");
const { verifyUser } = require("../../../middleware/authMiddleware");
// Business Owner Registration route
router.post(
  "/register",
  verifyUser("businessOwner"),
  uploadSingle("profileImage"),
  checkSalespersonLimit,
  salesPersonController.registerSalesPerson
);

// Get salespersons by storeID
router.get(
  "/store/:storeID",
  verifyUser("businessOwner"),
  salesPersonController.getSalesPersonsByStore
);

// Get salesperson by ID
router.get(
  "/:id",
  verifyUser("businessOwner"),
  salesPersonController.getSalesPersonById
);

// Update salesperson profile (self-update)
router.patch(
  "/profile",
  verifyUser("salesPerson"),
  uploadSingle("profileImage"),
  salesPersonController.updateSalesPersonProfile
);

// Update salesperson password (self-update)
router.patch(
  "/password",
  verifyUser("salesPerson"),
  salesPersonController.updateSalesPersonPassword
);

// Update salesperson by business owner
router.patch(
  "/:id",
  verifyUser("businessOwner"),
  salesPersonController.updateSalesPersonByBusinessOwner
);

module.exports = router;

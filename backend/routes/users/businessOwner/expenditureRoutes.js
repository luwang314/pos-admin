const express = require("express");
const router = express.Router();
const expenditureController = require("../../../controllers/users/businessOwner/expenditureController");
// const authMiddleware = require("../../../middleware/authMiddleware");
const { verifyUser } = require("../../../middleware/authMiddleware");

// Apply authentication middleware to all routes
router.post(
  "/",
  verifyUser("businessOwner"),
  expenditureController.createExpenditure
);

// Create expenditure (Business Owner only)
router.get("/", expenditureController.getAllExpenditures);

router.get("/filter", expenditureController.getAllExpenditures);

router.delete(
  "/:id",
  verifyUser("businessOwner"),
  expenditureController.deleteExpenditure
);

module.exports = router;

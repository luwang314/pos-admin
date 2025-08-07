const express = require("express");
const router = express.Router();
const stockController = require("../../controllers/store/stockController");
const { verifyUser } = require("../../middleware/authMiddleware");

// Add stock
router.post(
  "/add/:storeID",
  verifyUser("salesPerson"),
  stockController.createStock
);

// Get stock by ID
router.get(
  "/get/:stockID",
  verifyUser("salesPerson"),
  stockController.getStockById
);

// Get all stocks for a salesperson
router.get(
  "/get",
  verifyUser("salesPerson"),
  stockController.getStocksBySalesPerson
);

module.exports = router;

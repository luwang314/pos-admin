const express = require("express");
const router = express.Router();
const {
  placePurchase,
  getCustomerPurchases,
} = require("../../../controllers/users/customer/purchaseController");

// All cart routes require customer authentication
router.post("/placePurchase", placePurchase);
router.get("/customer/:customerId", getCustomerPurchases);

module.exports = router;

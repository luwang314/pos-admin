const express = require("express");
const router = express.Router();
const purchaseController = require("../../../controllers/users/salesPerson/purchaseController");
const { verifyUser } = require("../../../middleware/authMiddleware");

router.post(
  "/product/:storeId",
  verifyUser("salesPerson"),
  purchaseController.sendProductData
);
router.post(
  "/:storeId",
  verifyUser("salesPerson"),
  purchaseController.createSale
);
router.get("/", verifyUser("salesPerson"), purchaseController.getSales);
router.get(
  "/:saleId",
  verifyUser("salesPerson"),
  purchaseController.getSaleById
);

module.exports = router;

// /routes/users/customer/customerRoutes.js
const express = require("express");
const router = express.Router();
const {
  registerCustomer,
  getAllProductsWithStores,
  updateCustomerDetails,
  getAllCustomers,
  updatePassword,
  getCustomerCartHistory,
} = require("../../../controllers/users/customer/customerController");
const {
  getProductDetails,
} = require("../../../controllers/users/customer/customerController");
const { loginUser } = require("../../../controllers/auth/authController");

router.post("/register", registerCustomer);
router.post("/login", loginUser);
router.get("/:customerId/cart-history", getCustomerCartHistory);
router.get("/:storeId/:productId", getProductDetails);
router.get("/getAllProducts", getAllProductsWithStores);
router.put("/:customerId", updateCustomerDetails);
router.get("/", getAllCustomers);
router.put("/:customerId/password", updatePassword);

module.exports = router;

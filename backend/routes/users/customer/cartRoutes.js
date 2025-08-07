const express = require("express");
const { addToCart, removeFromCart, getCart } = require("../../../controllers/users/customer/cartController");
const router = express.Router();
const { verifyUser } = require("../../../middleware/authMiddleware");

// All cart routes require customer authentication
router.post("/addToCart", verifyUser("customer"), addToCart);
router.post("/removeFromCart", verifyUser("customer"), removeFromCart);
router.get("/getCart", verifyUser("customer"), getCart);

module.exports = router;
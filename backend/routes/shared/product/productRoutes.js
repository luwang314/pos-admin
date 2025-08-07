const express = require("express");
const router = express.Router();
const productController = require("../../../controllers/shared/product/productController");
const { verifyUser } = require("../../../middleware/authMiddleware");
const { uploadSingle } = require("../../../config/multer");

// Get all products with pagination and search
router.get(
  "/",
  verifyUser(["salesPerson", "businessOwner"]),
  productController.getAllProducts
);

// Create a new product - protected route for salespersons only
router.post(
  "/",
  verifyUser("salesPerson"),
  uploadSingle("productImage"), // Handle product image upload
  productController.createProduct
);

// Create a new product with custom attributes
router.post(
  "/with-attributes",
  verifyUser("salesPerson"),
  uploadSingle("productImage"),
  productController.createProductWithAttributes
);

// Get product by QR code - public route
router.get("/qr/:qrCode", productController.getProductByQRCode);

// Get product by ID - protected route for salespersons and business owners
router.get(
  "/:productID",
  verifyUser(["salesPerson", "businessOwner"]),
  productController.getProductById
);

module.exports = router;

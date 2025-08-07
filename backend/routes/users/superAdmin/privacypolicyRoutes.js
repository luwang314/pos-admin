const express = require("express");
const router = express.Router();
const privacyPolicyController = require("../../../controllers/users/superAdmin/privacypolicyController");
const { uploadSingle } = require("../../../config/multer");

// Create or Update Privacy Policy (uses form-data with 'file' field)
router.post(
  "/",
  uploadSingle(),
  privacyPolicyController.createOrUpdatePrivacyPolicy
);

// Get Privacy Policy details
router.get("/", privacyPolicyController.getPrivacyPolicy);

// View PDF in browser
router.get("/view", privacyPolicyController.viewPrivacyPolicyPDF);

// Delete Privacy Policy
router.delete("/", privacyPolicyController.deletePrivacyPolicy);

module.exports = router;

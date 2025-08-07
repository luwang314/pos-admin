const express = require("express");
const router = express.Router();
// const { verifyUser } = require('../../../middleware/authMiddleware');
const {
  uploadTerms,
  getTerms,
  downloadTerms,
} = require("../../../controllers/users/superAdmin/termsController");
const { uploadPdfSingle } = require("../../../config/pdfmulter");

router.post(
  "/",
  // verifyUser('superAdmin'),
  uploadPdfSingle("file"),
  uploadTerms
);

router.get(
  "/",
  getTerms
);

router.get(
  "/download",
  downloadTerms
);

module.exports = router;

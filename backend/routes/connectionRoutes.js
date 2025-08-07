const express = require("express");
const router = express.Router();
const connectionController = require("../controllers/connectionController");
const { verifyUser } = require("../middleware/authMiddleware");

// Generate pairing code (Mobile app)
router.post(
  "/generate/:storeId",
  verifyUser("salesPerson"),
  connectionController.generatePairingCode
);

// Validate pairing code (Web app)
router.post(
  "/validate",
  verifyUser(["businessOwner", "salesPerson"]),
  connectionController.validatePairingCode
);

// Establish connection (Web app)
router.post(
  "/:connectionId/establish",
  verifyUser(["businessOwner", "salesPerson"]),
  connectionController.establishConnection
);

// Disconnect (Both apps)
router.delete(
  "/:connectionId",
  verifyUser(["businessOwner", "salesPerson"]),
  connectionController.disconnect
);

module.exports = router;

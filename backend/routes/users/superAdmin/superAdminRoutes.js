const express = require("express");
const {
  superAdminLogin,
} = require("../../../controllers/users/superAdmin/superAdminController");
const { verifyUser } = require("../../../middleware/authMiddleware");

const router = express.Router();

router.post("/login", superAdminLogin);
router.get("/protected", verifyUser("superAdmin"), (req, res) => {
  res.json({ message: "Hello, superAdmin!" });
});

module.exports = router;

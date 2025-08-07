const jwt = require("jsonwebtoken");
const config = require("../../../config/superadmin");

const superAdminLogin = async (req, res) => {
  const { email, password } = req.body;

  // Simple validation
  if (email !== config.email || password !== config.password) {
    return res.status(401).json({ error: "Invalid super admin credentials" });
  }

  // Create token
  const token = jwt.sign(
    { email, role: "superAdmin" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({
    message: "Super admin logged in successfully",
    token,
    user: {
      email,
      role: "superAdmin",
    },
  });
};

module.exports = {
  superAdminLogin,
};

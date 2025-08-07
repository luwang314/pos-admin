const jwt = require("jsonwebtoken");
const BusinessOwner = require("../models/users/businessOwner/businessOwnerModel");
const Customer = require("../models/users/customer/customerModel");
const SalesPerson = require("../models/users/salesPerson/salesPersonModel");
require("dotenv").config();

/**
 * Middleware to verify users based on role.
 * @param {string|string[]} role - The required role(s) (e.g., "businessOwner", "customer", or ["businessOwner", "salesPerson"]).
 */
const verifyUser = (role) => async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Extract token

    if (!token) {
      return res.status(401).json({ error: "Unauthorized: No token provided" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // SuperAdmin bypass
    if (decoded.role === "superAdmin") {
      if (decoded.email !== process.env.SUPERADMIN_EMAIL) {
        return res
          .status(403)
          .json({ error: "Invalid superadmin credentials" });
      }
      req.user = {
        id: "superadmin-root",
        email: decoded.email,
        role: "superAdmin",
      };
      return next(); // Skip database checks for superAdmin
    }

    // Check if the user's role matches any of the required roles
    if (Array.isArray(role)) {
      if (!role.includes(decoded.role)) {
        return res.status(403).json({
          error: `Access denied: Role must be one of ${role.join(", ")}`,
        });
      }
    } else if (decoded.role !== role) {
      return res.status(403).json({ error: `Access denied: Not a ${role}` });
    }

    let user;
    // Check user role dynamically
    switch (decoded.role) {
      case "businessOwner":
        user = await BusinessOwner.findOne({ where: { email: decoded.email } });
        break;
      case "customer":
        user = await Customer.findOne({ where: { email: decoded.email } });
        break;
      case "salesPerson":
        user = await SalesPerson.findOne({ where: { email: decoded.email } });
        break;
      default:
        return res.status(403).json({ error: "Access denied: Invalid role" });
    }

    if (!user) {
      return res
        .status(403)
        .json({ error: `Access denied: Not a ${decoded.role}` });
    }

    req.user = user; // Attach user data to request
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
};

module.exports = { verifyUser };

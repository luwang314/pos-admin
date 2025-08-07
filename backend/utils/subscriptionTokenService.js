const crypto = require("crypto")
const jwt = require("jsonwebtoken")
require("dotenv").config()

// Generate a secure token for subscription upgrades
const generateUpgradeToken = (storeID, businessOwnerID) => {
  // Create a payload with store and business owner information
  const payload = {
    storeID,
    businessOwnerID,
    type: "subscription_upgrade",
    timestamp: Date.now(),
  }

  // Sign the token with JWT_SECRET and set expiration to 7 days
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "7d", // Token expires in 7 days
  })

  return token
}

// Verify an upgrade token
const verifyUpgradeToken = async (token) => {
  try {
    // Verify the token using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Check if token is for subscription upgrade
    if (decoded.type !== "subscription_upgrade") {
      throw new Error("Invalid token type")
    }

    // Return the decoded payload
    return decoded
  } catch (error) {
    console.error("Token verification error:", error.message)
    throw new Error("Invalid or expired token")
  }
}

module.exports = {
  generateUpgradeToken,
  verifyUpgradeToken,
}
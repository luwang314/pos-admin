const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Customer = require("../../models/users/customer/customerModel");
const BusinessOwner = require("../../models/users/businessOwner/businessOwnerModel");
const SalesPerson = require("../../models/users/salesPerson/salesPersonModel");
const { verifyEmailToken, sendEmail } = require("../../utils/emailServices");
require("dotenv").config();

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    let user = null;
    let role = null;
    user = await Customer.findOne({ where: { email } });
    if (user) role = "customer";

    if (!user) {
      user = await BusinessOwner.findOne({ where: { email } });
      if (user) role = "businessOwner";
    }
    if (!user) {
      user = await SalesPerson.findOne({ where: { email } });
      if (user) role = "salesPerson";
    }
    // If user is not found in any table
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    // Check if email is verified
    if (!user.isVerified) {
      return res
        .status(403)
        .json({ error: "Please verify your email before logging in" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Send response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role,
        contactNumber: user.contactNumber,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        ...(role === "salesPerson" && {
          shiftTimeStart: user.shiftTimeStart,
          shiftTimeEnd: user.shiftTimeEnd,
          salary: user.salary,
          commission: user.commission,
          storeID: user.storeID,
        }),
        ...(role === "customer" && {
          gender: user.gender,
          dob: user.dob,
        }),
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const verifyEmail = async (req, res) => {
  const { token, userType } = req.body; // Token received from frontend

  try {
    let userModel;

    // Select the appropriate model dynamically
    switch (userType) {
      case "BusinessOwner":
        userModel = BusinessOwner;
        break;
      case "Customer":
        userModel = Customer;
        break;
      case "SalesPerson":
        userModel = SalesPerson;
        break;
      default:
        return res.status(400).json({ message: "Invalid user type." });
    }

    // Use the helper function to verify email
    const message = await verifyEmailToken(token, userModel);

    res.status(200).json({ message });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// forgotPassword

const Sequelize = require("sequelize");
require("dotenv").config();

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    // Find user by email
    const user = await BusinessOwner.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }

    // Generate a 6-digit numeric reset token
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash the token for security (Fix applied here)
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set the reset token and expiry time (15 minutes from now)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes

    await user.save();

    // Email message with reset token
    const message = `
      <p>Your password reset verification code is:</p>
      <h2 style="text-align: center; user-select: all;">${resetToken}</h2>
      <p>Please enter this code on the verification page.</p>
      <p style="color: red; font-size: 12px;">Note: This is an automated email, and responses will not be monitored.</p>
    `;

    // Send email with reset code
    await sendEmail(user.email, "Password Reset Verification Code", message);

    res
      .status(200)
      .json({ message: "Password reset verification code sent to email" });
  } catch (error) {
    console.error("Error sending password reset token:", error);
    res.status(500).json({ message: "Error sending password reset token" });
  }
};

/**
 * Verify Reset Code: Checks if the provided reset code is valid.
 */
const verifyCode = async (req, res) => {
  const { resetToken } = req.body;

  try {
    // Hash the provided token to match the stored one
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Find user by token
    const user = await BusinessOwner.findOne({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { [Sequelize.Op.gt]: Date.now() }, // Check expiry
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    res.status(200).json({ message: "Token is valid", userId: user.id });
  } catch (err) {
    console.error("Error verifying token:", err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};

/**
 * Reset Password: Updates the user's password after verifying the reset code.
 */
const resetPassword = async (req, res) => {
  const { newPassword, confirmPassword } = req.body;
  const { userId } = req.params;

  try {
    // Check if passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Find user by ID
    const user = await BusinessOwner.findOne({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hash new password before saving
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password and clear reset token fields
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Error resetting password:", err);
    res.status(500).json({ message: "Error resetting password" });
  }
};

// Customer Forgot Password
const customerForgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  try {
    // Find user by email
    const user = await Customer.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }

    // Generate a 6-digit numeric reset token
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash the token for security
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Set the reset token and expiry time (15 minutes from now)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes

    await user.save();

    // Email message with reset token
    const message = `
      <p>Your password reset verification code is:</p>
      <h2 style="text-align: center; user-select: all;">${resetToken}</h2>
      <p>Please enter this code on the verification page.</p>
      <p style="color: red; font-size: 12px;">Note: This is an automated email, and responses will not be monitored.</p>
    `;

    // Send email with reset code
    await sendEmail(user.email, "Password Reset Verification Code", message);

    res
      .status(200)
      .json({ message: "Password reset verification code sent to email" });
  } catch (error) {
    console.error("Error sending password reset token:", error);
    res.status(500).json({ message: "Error sending password reset token" });
  }
};

/**
 * Verify Customer Reset Code: Checks if the provided reset code is valid.
 */
const customerVerifyCode = async (req, res) => {
  const { resetToken } = req.body;

  try {
    // Hash the provided token to match the stored one
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Find user by token
    const user = await Customer.findOne({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { [Sequelize.Op.gt]: Date.now() }, // Check expiry
      },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    res.status(200).json({ message: "Token is valid", userId: user.id });
  } catch (err) {
    console.error("Error verifying token:", err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};

/**
 * Reset Customer Password: Updates the user's password after verifying the reset code.
 */
const customerResetPassword = async (req, res) => {
  const { newPassword, confirmPassword } = req.body;
  const { userId } = req.params;

  try {
    // Check if passwords match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    // Find user by ID
    const user = await Customer.findOne({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Hash new password before saving
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the user's password and clear reset token fields
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    console.error("Error resetting password:", err);
    res.status(500).json({ message: "Error resetting password" });
  }
};

module.exports = {
  loginUser,
  verifyEmail,
  forgotPassword,
  verifyCode,
  resetPassword,
  customerForgotPassword,
  customerVerifyCode,
  customerResetPassword,
};

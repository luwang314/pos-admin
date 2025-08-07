const nodemailer = require("nodemailer");
require("dotenv").config();

// Configure transporter (Gmail example)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false, // Disable certificate validation
  },
});

/**
 * Send an email using nodemailer
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - Email body (HTML format)
 */
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"PocketPOS" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to}`);
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error.message);
    throw new Error("Email could not be sent");
  }
};

/**
 * Verify email using token for any user type
 * @param {string} token - Token sent to the user's email
 * @param {object} userModel - Sequelize model for the user (BusinessOwner, Customer, or SalesPerson)
 */
const verifyEmailToken = async (token, userModel) => {
  try {
    // Find the user with the matching token
    const user = await userModel.findOne({
      where: { verificationToken: token },
    });

    if (!user) {
      throw new Error("Invalid or expired token");
    }

    // Check if the user is already verified
    if (user.isVerified) {
      return "Your email is already verified! You can log in.";
    }

    // Set the user as verified and clear the token
    user.isVerified = true;
    user.verificationToken = null;
    await user.save();
    return "Email verified successfully! You can now log in.";
  } catch (error) {
    console.error("Error during email verification:", error);
    throw new Error("An error occurred during email verification");
  }
};

module.exports = { sendEmail, verifyEmailToken };

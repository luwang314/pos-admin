const PrivacyPolicy = require("../../../models/users/superAdmin/privacyPolicyModel");
const { uploadSingle } = require("../../../config/multer");
const fs = require("fs");
const path = require("path");

// Create or Update Privacy Policy
const createOrUpdatePrivacyPolicy = async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Check if the uploaded file is a PDF
    if (!req.file.mimetype.includes("pdf")) {
      return res.status(400).json({ error: "Only PDF files are allowed" });
    }

    // Get the Cloudinary URL from the uploaded file
    const pdfUrl = req.file.path;

    // Check if a privacy policy already exists
    const existingPolicy = await PrivacyPolicy.findOne();

    if (existingPolicy) {
      // Update existing policy
      existingPolicy.pdfUrl = pdfUrl;
      await existingPolicy.save();
      return res.status(200).json({
        message: "Privacy Policy updated successfully",
        policy: existingPolicy,
      });
    } else {
      // Create new policy
      const newPolicy = await PrivacyPolicy.create({ pdfUrl });
      return res.status(201).json({
        message: "Privacy Policy created successfully",
        policy: newPolicy,
      });
    }
  } catch (error) {
    console.error("Error in createOrUpdatePrivacyPolicy:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Get Privacy Policy
const getPrivacyPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne();

    if (!policy) {
      return res.status(404).json({ error: "Privacy Policy not found" });
    }

    return res.status(200).json({
      message: "Privacy Policy retrieved successfully",
      policy,
    });
  } catch (error) {
    console.error("Error in getPrivacyPolicy:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// View PDF in browser
const viewPrivacyPolicyPDF = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne();

    if (!policy) {
      return res.status(404).json({ error: "Privacy Policy not found" });
    }

    // Redirect to the Cloudinary URL
    return res.redirect(policy.pdfUrl);
  } catch (error) {
    console.error("Error in viewPrivacyPolicyPDF:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Delete Privacy Policy
const deletePrivacyPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne();

    if (!policy) {
      return res.status(404).json({ error: "Privacy Policy not found" });
    }

    await policy.destroy();
    return res
      .status(200)
      .json({ message: "Privacy Policy deleted successfully" });
  } catch (error) {
    console.error("Error in deletePrivacyPolicy:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  createOrUpdatePrivacyPolicy,
  getPrivacyPolicy,
  viewPrivacyPolicyPDF,
  deletePrivacyPolicy,
};

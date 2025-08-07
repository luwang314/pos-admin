const Terms = require("../../../models/users/superAdmin/termsModel");
const cloudinary = require("../../../config/cloudinary");

const uploadTerms = async (req, res) => {
  try {
    // 1. Validate the uploaded file
    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded",
        details:
          "Please ensure you're sending a file with the field name 'file'",
      });
    }

    // 2. Ensure the file is a PDF
    if (!req.file.mimetype.includes("pdf")) {
      return res.status(400).json({
        error: "Invalid file type",
        details: "Only PDF files are accepted",
      });
    }

    // 3. Extract original filename and preserve .pdf extension
    const originalName = req.file.originalname;
    const fileExtension = originalName.slice(originalName.lastIndexOf("."));
    const publicId = `documents/terms_${Date.now()}${fileExtension}`;

    // 4. Explicit upload to Cloudinary with PDF preservation
    const uploadResult = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "raw",
      public_id: publicId,
      format: "pdf", // Explicitly preserve as PDF
      overwrite: true,
      flags: "attachment",
    });

    // 5. Debug log the complete upload result
    console.log(
      "Cloudinary upload result:",
      JSON.stringify(uploadResult, null, 2)
    );

    // 6. Handle database operations
    const existingTerms = await Terms.findOne();

    if (existingTerms) {
      // Delete old file from Cloudinary
      try {
        await cloudinary.uploader.destroy(existingTerms.cloudinaryId);
        console.log(`Deleted previous file: ${existingTerms.cloudinaryId}`);
      } catch (err) {
        console.error("Warning: Could not delete old Cloudinary file", err);
      }

      // Update existing record
      await existingTerms.update({
        filePath: uploadResult.secure_url,
        cloudinaryId: uploadResult.public_id,
        publicUrl: uploadResult.secure_url,
      });

      return res.status(200).json({
        success: true,
        message: "Terms updated successfully",
        terms: {
          id: existingTerms.id,
          filePath: uploadResult.secure_url,
          cloudinaryId: uploadResult.public_id,
          publicUrl: uploadResult.secure_url,
          updatedAt: new Date(),
          createdAt: existingTerms.createdAt,
        },
      });
    }

    // Create new record
    const newTerms = await Terms.create({
      filePath: uploadResult.secure_url,
      cloudinaryId: uploadResult.public_id,
      publicUrl: uploadResult.secure_url,
    });

    return res.status(201).json({
      success: true,
      message: "Terms uploaded successfully",
      terms: {
        id: newTerms.id,
        filePath: uploadResult.secure_url,
        cloudinaryId: uploadResult.public_id,
        publicUrl: uploadResult.secure_url,
        updatedAt: newTerms.updatedAt,
        createdAt: newTerms.createdAt,
      },
    });
  } catch (error) {
    console.error("Terms upload failed:", {
      error: error.message,
      stack: error.stack,
      receivedFile: req.file || null,
    });

    return res.status(500).json({
      error: "Internal server error",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// In your getTerms controller:
const getTerms = async (req, res) => {
  try {
    const terms = await Terms.findOne();
    if (!terms?.publicUrl) {
      return res.status(404).json({ error: "No terms document found" });
    }

    // Add force download parameter
    const downloadUrl = terms.publicUrl.includes("?")
      ? `${terms.publicUrl}&fl_attachment`
      : `${terms.publicUrl}?fl_attachment`;

    res.json({
      success: true,
      pdfUrl: downloadUrl, // Now with force download flag
      cloudinaryId: terms.cloudinaryId,
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const downloadTerms = async (req, res) => {
  try {
    const term = await Terms.findOne();
    if (!term) return res.status(404).json({ message: "PDF not found" });

    const fileName = term.cloudinaryId.split("/").pop();
    const downloadUrl = `https://res.cloudinary.com/${process.env.CLOUD_NAME}/raw/upload/fl_attachment:${fileName}/${term.cloudinaryId}.pdf`;

    res.redirect(downloadUrl);
  } catch (err) {
    res.status(500).json({ message: "Download failed", error: err.message });
  }
};

module.exports = {
  uploadTerms,
  getTerms,
  downloadTerms,
};

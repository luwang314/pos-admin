// pdfMulter.js
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

// Define allowed file types - only PDF in this case
const fileFormats = {
  document: ["application/pdf"],
};

const maxSize = 5 * 1024 * 1024; // 5MB max file size

// Cloudinary storage configuration specifically for PDFs
const pdfStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    return {
      folder: "documents", // Always put PDFs in documents folder
      resource_type: "raw", // Important for non-image files
      type: "authenticated", // Helps prevent 401 errors
      format: "pdf", // Ensure format is PDF
      flags: "attachment", // Suggest browser to download rather than display
      secure: true,
      public_id: `documents/${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}`, // Unique filename
      use_filename: true,
      unique_filename: true,
    };
  },
});

// **Multer middleware for single PDF file upload**
const uploadPdfSingle = (fieldName = "file") => {
  return (req, res, next) => {
    multer({
      storage: pdfStorage,
      limits: { fileSize: maxSize },
      fileFilter: (req, file, cb) => {
        if (!fileFormats.document.includes(file.mimetype)) {
          return cb(new Error("Only PDF files are allowed"), false);
        }
        cb(null, true);
      },
    }).single(fieldName)(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  };
};

module.exports = { uploadPdfSingle };
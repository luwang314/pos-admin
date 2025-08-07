const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary");

// Define allowed file types
const fileFormats = {
  image: ["image/jpeg", "image/png", "image/gif"],
  document: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

const maxSize = 5 * 1024 * 1024; // 5MB max file size

// Cloudinary storage configuration
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let folder = "uploads"; // Default folder

    if (fileFormats.image.includes(file.mimetype)) folder = "images";
    if (fileFormats.document.includes(file.mimetype)) folder = "documents";

    return {
      folder: folder,
      resource_type: "auto",
      format: "jpg",
      quality: "auto",
      fetch_format: "auto",
      secure: true,
      transformation: [
        { width: 800, height: 800, crop: "limit" }, // Resize with aspect ratio
        { quality: "auto" }, // Optimize quality
        { fetch_format: "auto" }, // Optimize format
      ],
      public_id: `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}`, // Unique filename
      use_filename: true, // Use original filename
      unique_filename: true, // Ensure unique filenames
    };
  },
});

// **Multer middleware for single file upload**
const uploadSingle = (fieldName = "file") => {
  return (req, res, next) => {
    multer({
      storage: storage,
      limits: { fileSize: maxSize },
      fileFilter: (req, file, cb) => {
        if (
          !fileFormats.image.includes(file.mimetype) &&
          !fileFormats.document.includes(file.mimetype)
        ) {
          return cb(new Error("Invalid file type"), false);
        }
        cb(null, true);
      },
    }).single(fieldName)(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });
      next();
    });
  };
};

// **Multer middleware for multiple file upload**
const uploadMultiple = (fieldNames = ["files"], maxCount = 2) => {
  return (req, res, next) => {
    if (!Array.isArray(fieldNames) || fieldNames.length === 0) {
      return res.status(400).json({ error: "Invalid field names provided" });
    }

    const fieldsArray = fieldNames.map((name) => ({ name, maxCount }));

    const upload = multer({
      storage: storage,
      limits: { fileSize: maxSize },
      fileFilter: (req, file, cb) => {
        if (
          !fileFormats.image.includes(file.mimetype) &&
          !fileFormats.document.includes(file.mimetype)
        ) {
          return cb(new Error("Invalid file type"), false);
        }
        cb(null, true);
      },
    }).fields(fieldsArray);

    upload(req, res, (err) => {
      if (err) return res.status(400).json({ error: err.message });

      // 🔥 Debugging: Log parsed `req.body`
      console.log("Parsed req.body:", req.body);
      console.log("Parsed req.files:", req.files);

      next();
    });
  };
};

module.exports = { uploadSingle, uploadMultiple };

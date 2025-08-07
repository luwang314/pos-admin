const uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    // Return the file URL and MIME type if upload is successful
    res.json({
      fileUrl: req.file.path, // Cloudinary URL
      fileType: req.file.mimetype,
    });
  } catch (err) {
    console.error("Upload failed:", err.message);
    res.status(500).json({ error: "File upload failed", message: err.message });
  }
};

const uploadMultipleFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const uploadedFiles = req.files.map((file) => ({
      fileUrl: file.path,
      fileType: file.mimetype,
    }));

    res.json({ uploadedFiles });
  } catch (err) {
    console.error("Multiple file upload failed:", err.message);
    res
      .status(500)
      .json({ error: "Multiple file upload failed", message: err.message });
  }
};

module.exports = { uploadFile, uploadMultipleFiles };

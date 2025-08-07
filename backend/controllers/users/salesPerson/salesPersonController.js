const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Sequelize = require("sequelize");
const SalesPerson = require("../../../models/users/salesPerson/salesPersonModel");
const Store = require("../../../models/store/storeModel"); // Add the Store model import
const { sendEmail } = require("../../../utils/emailServices");
const { generateEmailTemplate } = require("../../../utils/emailTemplate");
const cloudinary = require("../../../config/cloudinary");
require("dotenv").config();

const registerSalesPerson = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Uploaded files:", req.file);
    const businessOwnerID = req.user.id;
    const profileImage = req.file ? req.file.path : null;
    const {
      email,
      fullName,
      salary,
      commission,
      contactNumber,
      password,
      shiftTimeStart,
      shiftTimeEnd,
      storeID,
    } = req.body;

    // Check if the storeID exists in the Store model
    const storeExists = await Store.findByPk(storeID);

    if (!storeExists) {
      return res.status(404).json({
        error: "Store with the given ID does not exist",
      });
    }

    // Check if the salesperson already exists
    const existingSalesPerson = await SalesPerson.findOne({
      where: { email },
    });

    if (existingSalesPerson) {
      return res.status(409).json({
        error: "Salesperson with this email already exists",
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Create the new salesperson
    const newSalesPerson = await SalesPerson.create({
      email,
      fullName,
      salary,
      commission,
      profileImage,
      contactNumber,
      password: hashedPassword,
      shiftTimeStart,
      shiftTimeEnd,
      businessOwnerID,
      storeID,
      verificationToken,
      isVerified: false, // Email not verified yet
    });

    // Send verification email using sendEmail function
    const verificationLink = `http://localhost:8082/verifyEmail?token=${verificationToken}&userType=SalesPerson`;
    const emailHTML = generateEmailTemplate(verificationLink);

    await sendEmail(email, "Verify Your Email", emailHTML);

    res.status(201).json({
      message:
        "Salesperson registered successfully. Please check your email to verify your account.",
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ error: "An error occurred during registration" });
  }
};

const getSalesPersonsByStore = async (req, res) => {
  try {
    const { storeID } = req.params;
    const { page = 1, limit = 10, search = "" } = req.query;

    // Convert search term to lowercase for case-insensitive search
    const searchTerm = search.toLowerCase();

    // Build where clause for search
    const whereClause = { storeID };
    if (search) {
      whereClause[Sequelize.Op.or] = [
        { fullName: { [Sequelize.Op.iLike]: `%${searchTerm}%` } },
        { email: { [Sequelize.Op.iLike]: `%${searchTerm}%` } },
      ];
    }

    // Get total count
    const totalCount = await SalesPerson.count({ where: whereClause });

    // Get verified count
    const verifiedCount = await SalesPerson.count({
      where: { ...whereClause, isVerified: true },
    });

    // Calculate pagination
    const totalPages = Math.ceil(totalCount / limit);
    const offset = (page - 1) * limit;

    // Get paginated salespersons
    const salesPersons = await SalesPerson.findAll({
      where: whereClause,
      order: [["createdAt", "DESC"]],
      limit,
      offset,
      attributes: { exclude: ["password"] },
    });

    res.json({
      salesPersons,
      currentPage: parseInt(page),
      totalPages,
      totalCount,
      verifiedCount,
    });
  } catch (error) {
    console.error("Error in getSalesPersonsByStore:", error);
    res.status(500).json({ message: "Error fetching salespersons" });
  }
};

const getSalesPersonById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!id) {
      return res.status(400).json({
        error: "Salesperson ID is required",
      });
    }

    // Get salesperson by ID
    const salesPerson = await SalesPerson.findOne({
      where: { id },
      attributes: [
        "id",
        "fullName",
        "email",
        "contactNumber",
        "salary",
        "commission",
        "shiftTimeStart",
        "shiftTimeEnd",
        "profileImage",
        "isVerified",
        "storeID",
        "businessOwnerID",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!salesPerson) {
      return res.status(404).json({
        error: "Salesperson not found",
      });
    }

    // Get store details
    const store = await Store.findOne({
      where: { storeID: salesPerson.storeID },
      attributes: ["storeID", "storeName", "storeType"],
    });

    res.status(200).json({
      ...salesPerson.toJSON(),
      store: store || null,
    });
  } catch (error) {
    console.error("Error fetching salesperson:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching salesperson" });
  }
};

const updateSalesPersonProfile = async (req, res) => {
  try {
    const { id } = req.user;
    const { fullName, contactNumber } = req.body;
    let profileImage = null;

    // Get current user data to check for existing profile image
    const currentUser = await SalesPerson.findOne({
      where: { id },
      attributes: ["profileImage"],
    });

    // Handle image upload if present
    if (req.file) {
      // If there's an existing profile image, delete it from Cloudinary
      if (currentUser.profileImage) {
        try {
          // Extract public_id from the Cloudinary URL
          const urlParts = currentUser.profileImage.split("/");
          const publicId = urlParts[urlParts.length - 1].split(".")[0];
          await cloudinary.uploader.destroy(publicId);
        } catch (error) {
          console.error("Error deleting old image:", error);
          // Continue with the update even if deletion fails
        }
      }

      // Upload new image to Cloudinary
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "salesperson_profiles",
      });
      profileImage = result.secure_url;

      // Delete the temporary file
      try {
        const fs = require("fs");
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (error) {
        console.error("Error deleting temporary file:", error);
      }
    }

    // Validate input
    if (!fullName || !contactNumber) {
      return res.status(400).json({
        error: "Full name and contact number are required",
      });
    }

    // Update only allowed fields
    const [updated] = await SalesPerson.update(
      {
        fullName,
        contactNumber,
        ...(profileImage && { profileImage }), // Only update profileImage if it exists
      },
      {
        where: { id },
        returning: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        error: "Salesperson not found",
      });
    }

    // Get updated user data
    const updatedUser = await SalesPerson.findOne({
      where: { id },
      attributes: [
        "id",
        "fullName",
        "email",
        "contactNumber",
        "profileImage",
        "shiftTimeStart",
        "shiftTimeEnd",
        "salary",
        "commission",
        "createdAt",
      ],
    });

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({
      error: "An error occurred while updating profile",
    });
  }
};

const updateSalesPersonPassword = async (req, res) => {
  try {
    const { id } = req.user;
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        error: "All password fields are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        error: "New password and confirm password do not match",
      });
    }

    // Get user
    const user = await SalesPerson.findOne({
      where: { id },
      attributes: ["id", "password"],
    });

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Current password is incorrect",
      });
    }

    // Validate new password strength
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        error:
          "New password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await SalesPerson.update({ password: hashedPassword }, { where: { id } });

    res.status(200).json({
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Error updating password:", error);
    res.status(500).json({
      error: "An error occurred while updating password",
    });
  }
};

const updateSalesPersonByBusinessOwner = async (req, res) => {
  try {
    const { id } = req.params;
    const { salary, commission, shiftTimeStart, shiftTimeEnd } = req.body;

    // Validate input
    if (!id) {
      return res.status(400).json({
        error: "Salesperson ID is required",
      });
    }

    // Get the salesperson
    const salesPerson = await SalesPerson.findOne({
      where: { id },
    });

    if (!salesPerson) {
      return res.status(404).json({
        error: "Salesperson not found",
      });
    }

    // Verify that the business owner owns this salesperson
    if (salesPerson.businessOwnerID !== req.user.id) {
      return res.status(403).json({
        error: "You are not authorized to update this salesperson",
      });
    }

    // Prepare update data
    const updateData = {};
    if (salary !== undefined) updateData.salary = salary;
    if (commission !== undefined) updateData.commission = commission;
    if (shiftTimeStart !== undefined)
      updateData.shiftTimeStart = shiftTimeStart;
    if (shiftTimeEnd !== undefined) updateData.shiftTimeEnd = shiftTimeEnd;

    // Update the salesperson
    await SalesPerson.update(updateData, {
      where: { id },
    });

    // Get updated salesperson data
    const updatedSalesPerson = await SalesPerson.findOne({
      where: { id },
      attributes: [
        "id",
        "fullName",
        "email",
        "contactNumber",
        "salary",
        "commission",
        "shiftTimeStart",
        "shiftTimeEnd",
        "profileImage",
        "isVerified",
        "storeID",
        "businessOwnerID",
        "createdAt",
        "updatedAt",
      ],
    });

    res.status(200).json({
      message: "Salesperson updated successfully",
      salesPerson: updatedSalesPerson,
    });
  } catch (error) {
    console.error("Error updating salesperson:", error);
    res.status(500).json({
      error: "An error occurred while updating salesperson",
    });
  }
};

module.exports = {
  registerSalesPerson,
  getSalesPersonsByStore,
  getSalesPersonById,
  updateSalesPersonProfile,
  updateSalesPersonPassword,
  updateSalesPersonByBusinessOwner,
};

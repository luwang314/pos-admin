const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const Sequelize = require("sequelize");
const BusinessOwner = require("../../../models/users/businessOwner/businessOwnerModel");
const Store = require("../../../models/store/storeModel");
const { sendEmail } = require("../../../utils/emailServices");
const { generateEmailTemplate } = require("../../../utils/emailTemplate");
require("dotenv").config();

const registerBusinessOwner = async (req, res) => {
  try {
    console.log("Uploaded files:", req.files);

    if (!req.files || !req.files.cidFront || !req.files.cidBack) {
      return res.status(400).json({
        error: "Both CID front and back images are required",
      });
    }

    const cidFront = req.files.cidFront[0].path;
    const cidBack = req.files.cidBack[0].path;
    const { cidNumber, fullName, email, contactNumber, password } = req.body;

    const existingOwner = await BusinessOwner.findOne({
      where: { [Sequelize.Op.or]: [{ email }, { cidNumber }] },
    });

    if (existingOwner) {
      return res.status(400).json({
        error: "Business owner with this email or CID number already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    // Create the business owner
    const newOwner = await BusinessOwner.create({
      cidNumber,
      fullName,
      email,
      contactNumber,
      password: hashedPassword,
      cidImage: JSON.stringify({ front: cidFront, back: cidBack }),
      verificationToken,
      isVerified: false, // Email not verified yet
    });

    // Send verification email
    const verificationLink = `http://localhost:8082/verifyEmail?token=${verificationToken}&userType=BusinessOwner`;
    const emailHTML = generateEmailTemplate(verificationLink);

    await sendEmail(email, "Verify Your Email", emailHTML);

    res.status(201).json({
      message:
        "Business owner registered successfully. Please check your email to verify your account.",
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ error: "An error occurred during registration" });
  }
};

// Add this new controller method at the bottom
const getBusinessOwnerStats = async (req, res) => {
  try {
    // Count all verified business owners (considered "authorized")
    const totalAuthorizedBusinessOwner = await BusinessOwner.count({
      where: {
        isVerified: true, // Only count verified businesses
      },
    });

    // Count unverified registrations (pending)
    const totalPendingBusiness = await BusinessOwner.count({
      where: {
        isVerified: false,
      },
    });

    res.status(200).json({
      totalAuthorizedBusinessOwner,
      totalPendingBusiness,
    });
  } catch (error) {
    console.error("Error fetching business stats:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getStoreById = async (req, res) => {
  try {
    const { storeId } = req.params;

    const store = await Store.findByPk(storeId, {
      include: [
        {
          model: BusinessOwner,
          as: "businessOwner",
          attributes: [
            "id",
            "fullName",
            "email",
            "contactNumber",
            "cidNumber",
            "isVerified",
          ],
          include: [
            {
              model: Store,
              as: "stores",
              attributes: ["storeID", "storeName"],
            },
          ],
        },
      ],
    });

    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Parse CID images if needed
    let cidImages = {};
    try {
      cidImages = store.businessOwner.cidImage
        ? JSON.parse(store.businessOwner.cidImage)
        : {};
    } catch (error) {
      console.error("Error parsing CID images:", error);
    }

    const response = {
      store: {
        storeID: store.storeID,
        storeName: store.storeName,
        storeType: store.storeType,
        licenseNumber: store.licenseNumber,
        licenseImage: store.licenseImage
          ? `${process.env.BACKEND_URL}/${store.licenseImage}`
          : null,
        websiteURL: store.websiteURL,
        storeContactNumber: store.storeContactNumber,
        storeEmail: store.storeEmail,
        logo: store.logo ? `${process.env.BACKEND_URL}/${store.logo}` : null,
        isAuthorized: store.isAuthorized,
        createdAt: store.createdAt,
        updatedAt: store.updatedAt,
      },
      businessOwner: {
        id: store.businessOwner.id,
        fullName: store.businessOwner.fullName,
        email: store.businessOwner.email,
        contactNumber: store.businessOwner.contactNumber,
        cidNumber: store.businessOwner.cidNumber,
        isVerified: store.businessOwner.isVerified,
        cidFrontImage: cidImages.front
          ? `${process.env.BACKEND_URL}/${cidImages.front}`
          : null,
        cidBackImage: cidImages.back
          ? `${process.env.BACKEND_URL}/${cidImages.back}`
          : null,
        storesOwned: store.businessOwner.stores.map((s) => ({
          storeID: s.storeID,
          storeName: s.storeName,
        })),
      },
    };

    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching store:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// In storeController.js
const updateStoreStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAuthorized } = req.body;

    const store = await Store.findByPk(id);
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    await store.update({ isAuthorized });
    res.status(200).json({
      success: true,
      message: "Store status updated successfully",
    });
  } catch (error) {
    console.error("Error updating store status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update the exports at the bottom
module.exports = {
  registerBusinessOwner,
  getBusinessOwnerStats,
  getStoreById,
  updateStoreStatus,
};

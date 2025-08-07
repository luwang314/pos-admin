const Store = require("../../models/store/storeModel");
const { Op } = require("sequelize");
const SalesPerson = require("../../models/users/salesPerson/salesPersonModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const BusinessOwner = require("../../models/users/businessOwner/businessOwnerModel");

const addStore = async (req, res) => {
  try {
    const businessOwnerID = req.user.id;
    console.log("Logged-in Business Owner ID:", businessOwnerID);

    // Get file paths for both images
    const logo = req.files?.logo?.[0]?.path || null;
    const licenseImage = req.files?.licenseImage?.[0]?.path || null;

    // Trim keys in req.body
    const cleanedBody = Object.fromEntries(
      Object.entries(req.body).map(([key, value]) => [key.trim(), value])
    );
    const {
      storeName,
      storeType,
      licenseNumber,
      websiteURL,
      storeContactNumber,
      storeEmail,
    } = cleanedBody;

    // Ensure required fields are provided
    if (
      !storeName ||
      !storeType ||
      !licenseNumber ||
      !storeContactNumber ||
      !storeEmail
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Check if a store with the same email already exists
    const existingStore = await Store.findOne({ where: { storeEmail } });
    if (existingStore) {
      return res.status(400).json({
        error:
          "A store with this email already exists. Please use a different email address.",
      });
    }

    // Create Stripe Express account
    let stripeAccount;
    try {
      const fakePhone = "+659" + Math.floor(1000000 + Math.random() * 9000000);

      stripeAccount = await stripe.accounts.create({
        type: "express",
        country: "SG",
        email: storeEmail,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        business_type: "individual",
        individual: {
          first_name: "Test", // ✅ Use placeholder names for test mode
          last_name: "User",
          email: storeEmail,
          phone: fakePhone,
        },
        business_profile: {
          mcc: "5812", // Food and Beverage
          url: websiteURL || undefined,
        },
        settings: {
          payouts: {
            schedule: {
              interval: "manual",
            },
          },
        },
      });
      console.log("Stripe account created:", stripeAccount.id);
    } catch (error) {
      console.error("Error creating Stripe account:", error);
      return res.status(500).json({
        error: "Failed to create payment account. Please try again.",
        details: error.message,
      });
    }

    // Create account link for onboarding
    let accountLink;
    try {
      accountLink = await stripe.accountLinks.create({
        account: stripeAccount.id,
        refresh_url: `${process.env.FRONTEND_URL}/store/onboarding/refresh`,
        return_url: `${process.env.FRONTEND_URL}/store/onboarding/complete`,
        type: "account_onboarding",
      });
      console.log("Account link created");
    } catch (error) {
      console.error("Error creating account link:", error);
      // If we fail to create the account link, we should delete the Stripe account
      await stripe.accounts.del(stripeAccount.id);
      return res.status(500).json({
        error: "Failed to create onboarding link. Please try again.",
        details: error.message,
      });
    }

    // Create store with Stripe account ID
    const newStore = await Store.create({
      storeName,
      storeType,
      licenseImage,
      licenseNumber,
      websiteURL,
      storeContactNumber,
      storeEmail,
      logo,
      businessOwnerID,
      subscriptionID: 1,
      stripeAccountId: stripeAccount.id,
      stripeOnboardingStatus: "incomplete",
      bankAccountLinked: false,
      stripeAccountStatus: "restricted",
      stripePublishableKey: stripeAccount.publishable_key,
    });
    // Automatically start trial subscription for new stores
    try {
      // Calculate trial end date (4 MINUTES from now for testing)
      const startDate = new Date();
      const endDate = new Date();
      endDate.setMinutes(endDate.getMinutes() + 4);

      // Create the trial subscription
      const TrialSubscription = require("../../models/store/trialSubscriptionModel");
      const trialSubscription = await TrialSubscription.create({
        storeID: newStore.storeID,
        startDate,
        endDate,
        isActive: true,
      });

      console.log(
        "Trial subscription created automatically:",
        trialSubscription.id
      );

      // Send trial started email
      const { sendEmail } = require("../../utils/emailServices");
      const {
        generateTrialStartedEmail,
      } = require("../../utils/emailTemplate");

      const businessOwner = await BusinessOwner.findByPk(businessOwnerID);
      if (businessOwner) {
        const emailSubject = "Your Trial Subscription Has Started";
        const emailContent = generateTrialStartedEmail(
          businessOwner.fullName,
          newStore.storeName,
          startDate,
          endDate
        );

        await sendEmail(businessOwner.email, emailSubject, emailContent);
        console.log("Trial started email sent to:", businessOwner.email);
      }
    } catch (trialError) {
      console.error("Error creating trial subscription:", trialError);
      // Don't fail the store creation if trial creation fails
    }

    res.status(201).json({
      message: "Store registered successfully with Trial subscription",
      store: newStore,
    });
  } catch (error) {
    console.error("Error adding store:", error);
    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        error:
          "Validation error: " + error.errors.map((e) => e.message).join(", "),
      });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

const getStores = async (req, res) => {
  try {
    // Get pagination parameters from query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const searchTerm = req.query.search || "";

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause = {};

    // Only filter by businessOwnerID if user is NOT a superAdmin
    if (req.user.role !== "superAdmin") {
      whereClause.businessOwnerID = req.user.id;
    }

    if (searchTerm) {
      whereClause.storeName = { [Op.iLike]: `%${searchTerm}%` };
    }

    // Get total count for pagination
    const totalStores = await Store.count({ where: whereClause });
    const totalPages = Math.ceil(totalStores / limit);

    // Fetch stores with pagination
    const stores = await Store.findAll({
      where: whereClause,
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    res.status(200).json({
      stores,
      currentPage: page,
      totalPages,
      totalStores,
    });
  } catch (error) {
    console.error("Error fetching stores:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getStoreById = async (req, res) => {
  try {
    const { storeId } = req.params;
    const businessOwnerID = req.user.id;

    console.log(
      "Fetching store with ID:",
      storeId,
      "for business owner:",
      businessOwnerID
    );

    const store = await Store.findOne({
      where: {
        storeID: storeId,
        businessOwnerID,
      },
      attributes: [
        "storeID",
        "storeName",
        "storeType",
        "licenseImage",
        "licenseNumber",
        "websiteURL",
        "storeContactNumber",
        "storeEmail",
        "logo",
        "businessOwnerID",
        "subscriptionID",
        "stripeAccountId",
        "stripeOnboardingStatus",
        "bankAccountLinked",
        "stripeAccountStatus",
        "stripePublishableKey",
        "isAuthorized",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!store) {
      console.log("Store not found with ID:", storeId);
      return res.status(404).json({ error: "Store not found" });
    }

    console.log("Store found:", {
      storeName: store.storeName,
      stripeOnboardingStatus: store.stripeOnboardingStatus,
      bankAccountLinked: store.bankAccountLinked,
      stripeAccountStatus: store.stripeAccountStatus,
    });

    // If onboarding is incomplete, create an account link
    let onboardingUrl = null;
    if (
      store.stripeOnboardingStatus === "incomplete" &&
      store.stripeAccountId
    ) {
      try {
        const accountLink = await stripe.accountLinks.create({
          account: store.stripeAccountId,
          refresh_url: `${process.env.FRONTEND_URL}/store/onboarding/refresh`,
          return_url: `${process.env.FRONTEND_URL}/store/onboarding/complete`,
          type: "account_onboarding",
        });
        onboardingUrl = accountLink.url;
        console.log("Created onboarding URL for store:", store.storeID);
      } catch (error) {
        console.error("Error creating account link:", error);
        // Don't fail the request if we can't create the link
      }
    }

    res.status(200).json({
      store,
      onboardingUrl, // Include the URL in the response
    });
  } catch (error) {
    console.error("Error fetching store:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getSalespersonStore = async (req, res) => {
  try {
    console.log("getSalespersonStore called");
    console.log("Request user:", req.user);

    const salesPersonID = req.user.id;
    console.log("Looking for salesperson with ID:", salesPersonID);

    // First, find the salesperson
    const salesPerson = await SalesPerson.findOne({
      where: { id: salesPersonID },
    });

    console.log("Found salesperson:", salesPerson?.dataValues);

    if (!salesPerson) {
      console.log("Salesperson not found");
      return res.status(404).json({ error: "Salesperson not found" });
    }

    console.log("Salesperson's storeID:", salesPerson.storeID);

    // Now find the store directly
    const store = await Store.findOne({
      where: { storeID: salesPerson.storeID },
    });

    console.log("Found store:", store?.dataValues);

    if (!store) {
      console.log("No store found with ID:", salesPerson.storeID);
      return res.status(404).json({
        error: "No store associated with this salesperson",
        debug: {
          salesPersonID: salesPerson.id,
          storeID: salesPerson.storeID,
        },
      });
    }

    console.log("Returning store:", store.dataValues);
    res.status(200).json({
      store: store,
    });
  } catch (error) {
    console.error("Error in getSalespersonStore:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({
      error: "Internal server error",
      details: error.message,
      debug: {
        salesPersonID: req.user?.id,
        errorName: error.name,
        errorMessage: error.message,
      },
    });
  }
};

const createPaymentIntent = async (req, res) => {
  try {
    const { amount, storeId } = req.body;
    console.log("Creating payment intent with amount:", amount);

    // Get the store
    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // First check if the store has a valid Stripe account
    if (!store.stripeAccountId) {
      return res.status(400).json({
        error:
          "Store does not have a valid payment account. Please contact support.",
      });
    }

    // Check account capabilities
    const account = await stripe.accounts.retrieve(store.stripeAccountId);
    if (!account.capabilities?.transfers?.enabled) {
      // Create new account link for onboarding
      const accountLink = await stripe.accountLinks.create({
        account: store.stripeAccountId,
        refresh_url: `${process.env.FRONTEND_URL}/store/onboarding/refresh`,
        return_url: `${process.env.FRONTEND_URL}businessOwner/myBusiness`,
        type: "account_onboarding",
      });

      return res.status(400).json({
        error:
          "Payment processing is not fully set up yet. Please complete the onboarding process.",
        onboardingUrl: accountLink.url,
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.max(Math.round(amount * 100), 50), // Convert to cents and ensure minimum 50 cents
      currency: "sgd",
      automatic_payment_methods: {
        enabled: true,
      },
      // Remove transfer_data for testing
      // transfer_data: {
      //   destination: store.stripeAccountId,
      // },
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Error creating payment intent:", error);
    if (error.code === "insufficient_capabilities_for_transfer") {
      // Create new account link for onboarding
      const accountLink = await stripe.accountLinks.create({
        account: store.stripeAccountId,
        refresh_url: `${process.env.FRONTEND_URL}/store/onboarding/refresh`,
        return_url: `${process.env.FRONTEND_URL}/store/onboarding/complete`,
        type: "account_onboarding",
      });
      return res.status(400).json({
        error:
          "Payment processing is not fully set up yet. Please complete the onboarding process.",
        onboardingUrl: accountLink.url,
      });
    }
    res.status(500).json({
      error: "Failed to create payment intent. Please try again.",
      details: error.message,
    });
  }
};
const getStoreStats = async (req, res) => {
  try {
    const [totalAuthorizedStores, totalPendingStores] = await Promise.all([
      Store.count({ where: { isAuthorized: true } }),
      Store.count({ where: { isAuthorized: false } }),
    ]);

    res.status(200).json({
      success: true,
      totalAuthorizedStores,
      totalPendingStores,
    });
  } catch (error) {
    console.error("Error fetching store stats:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  addStore,
  getStores,
  getStoreById,
  getSalespersonStore,
  createPaymentIntent,
  getStoreStats,
};

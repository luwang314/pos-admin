const Store = require("../../models/store/storeModel");
const TrialSubscription = require("../../models/store/trialSubscriptionModel");
const BasicPlanSubscription = require("../../models/store/basicPlanSubscriptionModel");
const PremiumPlanSubscription = require("../../models/store/premiumPlanSubscriptionModel");
const BusinessOwner = require("../../models/users/businessOwner/businessOwnerModel");
const Subscription = require("../../models/store/subscriptionModel");
const SubscriptionFeatures = require("../../models/store/subscriptionFeaturesModel");
const { sendEmail } = require("../../utils/emailServices");
const {
  generateTrialStartedEmail,
  generateTrialReminderEmail,
  generateTrialExpiredEmail,
  generateSubscriptionUpgradedEmail,
} = require("../../utils/emailTemplate");
const {
  generateUpgradeToken,
  verifyUpgradeToken,
} = require("../../utils/subscriptionTokenService");
const { Op } = require("sequelize");

// Start a trial subscription for a store
const startTrial = async (req, res) => {
  try {
    console.log("Request body:", req.body);

    const { storeID } = req.body;

    // Validate storeID
    if (!storeID) {
      return res.status(400).json({ error: "storeID is required" });
    }

    const businessOwnerID = req.user.id;
    console.log("Business Owner ID:", businessOwnerID);
    console.log("Store ID:", storeID);

    // Check if the store exists and belongs to the business owner
    const store = await Store.findOne({
      where: {
        storeID: storeID,
        businessOwnerID: businessOwnerID,
      },
    });

    if (!store) {
      return res
        .status(404)
        .json({ error: "Store not found or you don't have permission" });
    }

    // Check if the store already has an active trial
    const existingTrial = await TrialSubscription.findOne({
      where: {
        storeID: storeID,
        isActive: true,
      },
    });

    if (existingTrial) {
      return res.status(400).json({
        error: "This store already has an active trial subscription",
        trialDetails: existingTrial,
      });
    }

    // Calculate trial end date (4 MINUTES from now for testing)
    const startDate = new Date();
    const endDate = new Date();

    // Set to 4 minutes instead of 7 minutes for testing
    endDate.setMinutes(endDate.getMinutes() + 4);

    console.log("Trial start date:", startDate);
    console.log("Trial end date:", endDate);
    console.log(
      "Trial duration (minutes):",
      (endDate - startDate) / (1000 * 60)
    );

    // Create the trial subscription
    const trialSubscription = await TrialSubscription.create({
      storeID: storeID,
      startDate,
      endDate,
      isActive: true,
    });

    // Update store with trial subscription ID (1 for trial)
    await store.update({
      subscriptionID: 1, // Set trial subscription ID
    });

    // Send confirmation email to the business owner
    const businessOwner = await BusinessOwner.findByPk(businessOwnerID);
    const emailSubject = "Your Trial Subscription Has Started";
    const emailContent = generateTrialStartedEmail(
      businessOwner.fullName,
      store.storeName,
      startDate,
      endDate
    );

    await sendEmail(businessOwner.email, emailSubject, emailContent);
    console.log("Trial started email sent to:", businessOwner.email);

    res.status(201).json({
      message:
        "Trial subscription started successfully (4 MINUTE TRIAL FOR TESTING)",
      trialDetails: trialSubscription,
    });
  } catch (error) {
    console.error("Error starting trial:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Get trial subscription details for a store
const getTrialDetails = async (req, res) => {
  try {
    const { storeID } = req.params;
    const businessOwnerID = req.user.id;

    // Check if the store exists and belongs to the business owner
    const store = await Store.findOne({
      where: {
        storeID: storeID,
        businessOwnerID,
      },
    });

    if (!store) {
      return res
        .status(404)
        .json({ error: "Store not found or you don't have permission" });
    }

    // Get the trial subscription details
    const trialSubscription = await TrialSubscription.findOne({
      where: {
        storeID,
      },
    });

    if (!trialSubscription) {
      return res
        .status(404)
        .json({ error: "No trial subscription found for this store" });
    }

    // Calculate remaining minutes for testing
    const currentDate = new Date();
    const endDate = new Date(trialSubscription.endDate);
    const remainingMinutes = Math.ceil((endDate - currentDate) / (1000 * 60));

    res.json({
      trialDetails: trialSubscription,
      remainingMinutes: remainingMinutes > 0 ? remainingMinutes : 0,
      status: trialSubscription.isActive ? "active" : "expired",
    });
  } catch (error) {
    console.error("Error fetching trial details:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Cancel a trial subscription
const cancelTrial = async (req, res) => {
  try {
    const { storeID } = req.params;
    const businessOwnerID = req.user.id;

    // Check if the store exists and belongs to the business owner
    const store = await Store.findOne({
      where: {
        storeID: storeID,
        businessOwnerID,
      },
    });

    if (!store) {
      return res
        .status(404)
        .json({ error: "Store not found or you don't have permission" });
    }

    // Get the trial subscription
    const trialSubscription = await TrialSubscription.findOne({
      where: {
        storeID,
        isActive: true,
      },
    });

    if (!trialSubscription) {
      return res
        .status(404)
        .json({ error: "No active trial subscription found for this store" });
    }

    // Update the trial subscription
    await trialSubscription.update({
      isActive: false,
    });

    await store.destroy();

    res.json({
      message: "Trial subscription cancelled successfully",
    });
  } catch (error) {
    console.error("Error cancelling trial:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Upgrade from trial to paid subscription
const upgradeToPaid = async (req, res) => {
  try {
    const { storeID, subscriptionID } = req.body;
    const businessOwnerID = req.user.id;

    // Check if the store exists and belongs to the business owner
    const store = await Store.findOne({
      where: {
        storeID: storeID,
        businessOwnerID,
      },
    });

    if (!store) {
      return res
        .status(404)
        .json({ error: "Store not found or you don't have permission" });
    }

    // Get the trial subscription
    const trialSubscription = await TrialSubscription.findOne({
      where: {
        storeID,
      },
    });

    if (!trialSubscription) {
      return res
        .status(404)
        .json({ error: "No trial subscription found for this store" });
    }

    // Update the trial subscription
    await trialSubscription.update({
      isActive: false,
      convertedToPaid: true,
    });

    // Update the store with the new subscription ID
    await store.update({
      subscriptionID,
    });

    // Send confirmation email
    const businessOwner = await BusinessOwner.findByPk(businessOwnerID);
    const emailSubject = "Subscription Upgraded Successfully";

    // Get the subscription plan name
    const subscription = await Subscription.findByPk(subscriptionID);
    const planName = subscription ? subscription.subscriptionName : "Paid Plan";

    const emailContent = generateSubscriptionUpgradedEmail(
      businessOwner.fullName,
      store.storeName,
      planName
    );

    await sendEmail(businessOwner.email, emailSubject, emailContent);

    res.json({
      message: "Successfully upgraded from trial to paid subscription",
      storeDetails: store,
    });
  } catch (error) {
    console.error("Error upgrading subscription:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Process trial notifications (ENHANCED VERSION)
const processTrialNotifications = async () => {
  try {
    const currentDate = new Date();
    console.log(
      "Processing trial notifications at:",
      currentDate.toISOString()
    );

    // Find trials that need reminders (2 MINUTES before expiration)
    const reminderStartTime = new Date(currentDate.getTime() + 1 * 60 * 1000); // 1 minute from now
    const reminderEndTime = new Date(currentDate.getTime() + 3 * 60 * 1000); // 3 minutes from now

    console.log(
      "Looking for trials expiring between:",
      reminderStartTime.toISOString(),
      "and",
      reminderEndTime.toISOString()
    );

    // Find trials needing reminders
    const trialsNeedingReminders = await TrialSubscription.findAll({
      where: {
        endDate: {
          [Op.between]: [reminderStartTime, reminderEndTime],
        },
        reminderSent: false,
        isActive: true,
      },
    });

    console.log(
      `Found ${trialsNeedingReminders.length} trials needing reminders`
    );

    // Send reminder emails
    for (const trial of trialsNeedingReminders) {
      try {
        console.log(
          `Processing reminder for trial ID: ${trial.id}, StoreID: ${trial.storeID}`
        );

        const store = await Store.findByPk(trial.storeID);
        if (!store) {
          console.error(`Store not found for trial ${trial.id}`);
          continue;
        }

        const businessOwner = await BusinessOwner.findByPk(
          store.businessOwnerID
        );
        if (!businessOwner) {
          console.error(`Business owner not found for store ${store.storeID}`);
          continue;
        }

        console.log(
          `Sending reminder to: ${businessOwner.email} for store: ${store.storeName}`
        );

        // Generate upgrade token
        const upgradeToken = generateUpgradeToken(
          store.storeID,
          businessOwner.id
        );

        const emailSubject = "Your Trial Subscription is Ending Soon!";
        const emailContent = generateTrialReminderEmail(
          businessOwner.fullName,
          store.storeName,
          trial.endDate,
          upgradeToken,
          store.storeID
        );

        await sendEmail(businessOwner.email, emailSubject, emailContent);
        console.log(
          `Reminder email sent successfully to: ${businessOwner.email}`
        );

        // Update reminder status
        await trial.update({ reminderSent: true });
        console.log(`Trial ${trial.id} marked as reminder sent`);
      } catch (error) {
        console.error(`Error sending reminder for trial ${trial.id}:`, error);
      }
    }

    // Find expired trials that haven't been notified
    console.log("Looking for expired trials that need notification...");
    const expiredTrials = await TrialSubscription.findAll({
      where: {
        endDate: {
          [Op.lt]: currentDate,
        },
        expirationNotificationSent: false,
        isActive: true,
      },
    });

    console.log(
      `Found ${expiredTrials.length} expired trials needing notification`
    );

    // Send expiration emails and update trial status
    for (const trial of expiredTrials) {
      try {
        console.log(
          `Processing expiration for trial ID: ${trial.id}, StoreID: ${trial.storeID}`
        );

        const store = await Store.findByPk(trial.storeID);
        if (!store) {
          console.error(`Store not found for expired trial ${trial.id}`);
          continue;
        }

        const businessOwner = await BusinessOwner.findByPk(
          store.businessOwnerID
        );
        if (!businessOwner) {
          console.error(
            `Business owner not found for expired store ${store.storeID}`
          );
          continue;
        }

        console.log(
          `Sending expiration email to: ${businessOwner.email} for store: ${store.storeName}`
        );

        const emailSubject = "Your Trial Subscription Has Expired";
        const emailContent = generateTrialExpiredEmail(
          businessOwner.fullName,
          store.storeName
        );

        await sendEmail(businessOwner.email, emailSubject, emailContent);
        console.log(
          `Expiration email sent successfully to: ${businessOwner.email}`
        );

        // Update trial status
        await trial.update({
          isActive: false,
          expirationNotificationSent: true,
        });
        console.log(
          `Trial ${trial.id} marked as expired and notification sent`
        );
      } catch (error) {
        console.error(
          `Error processing expiration for trial ${trial.id}:`,
          error
        );
      }
    }

    const result = {
      reminders: trialsNeedingReminders.length,
      expirations: expiredTrials.length,
      timestamp: currentDate.toISOString(),
    };

    console.log("Trial notifications processed successfully:", result);
    return result;
  } catch (error) {
    console.error("Error processing trial notifications:", error);
    throw error;
  }
};

// Verify upgrade token
const verifyToken = async (req, res) => {
  try {
    const { token, storeID } = req.body;

    if (!token || !storeID) {
      return res.status(400).json({ error: "Token and storeID are required" });
    }

    // Verify the token
    const decoded = await verifyUpgradeToken(token);

    // Check if the token is for the correct store
    if (decoded.storeID != storeID) {
      return res.status(403).json({ error: "Invalid token for this store" });
    }

    // Get store details
    const store = await Store.findByPk(storeID);
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Get business owner details
    const businessOwner = await BusinessOwner.findByPk(decoded.businessOwnerID);
    if (!businessOwner) {
      return res.status(404).json({ error: "Business owner not found" });
    }

    // Check if store has a paid subscription (Basic or Premium)
    let isSubscribed = false;
    let subscriptionName = null;

    if (store.subscriptionID === 2 || store.subscriptionID === 3) {
      // Get the subscription details
      const subscription = await Subscription.findByPk(store.subscriptionID);
      if (subscription) {
        isSubscribed = true;
        subscriptionName = subscription.subscriptionName;
      }
    } else {
      // Check if store has an active trial
      const trialSubscription = await TrialSubscription.findOne({
        where: {
          storeID,
          isActive: true,
        },
      });

      // If there's an active trial, don't consider it as "subscribed"
      // This allows users to upgrade from trial to paid plans
      isSubscribed = false;
    }

    // Return store and business owner details
    res.json({
      message: "Token verified successfully",
      storeDetails: {
        storeID: store.storeID,
        storeName: store.storeName,
        storeType: store.storeType,
        isSubscribed: isSubscribed,
        subscriptionName: subscriptionName,
        subscriptionID: store.subscriptionID,
      },
      businessOwnerDetails: {
        id: businessOwner.id,
        fullName: businessOwner.fullName,
        email: businessOwner.email,
      },
    });
  } catch (error) {
    console.error("Error verifying upgrade token:", error);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

// Complete subscription upgrade to Basic Plan
const completeUpgrade = async (req, res) => {
  try {
    const { token, storeID, subscriptionID, paymentMethod, paymentDetails } =
      req.body;

    if (!token || !storeID || !subscriptionID) {
      return res
        .status(400)
        .json({ error: "Token, storeID, and subscriptionID are required" });
    }

    // Verify the token
    const decoded = await verifyUpgradeToken(token);

    // Check if the token is for the correct store
    if (decoded.storeID != storeID) {
      return res.status(403).json({ error: "Invalid token for this store" });
    }

    // Get store details
    const store = await Store.findByPk(storeID);
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Get business owner details
    const businessOwner = await BusinessOwner.findByPk(decoded.businessOwnerID);
    if (!businessOwner) {
      return res.status(404).json({ error: "Business owner not found" });
    }

    // Check if store already has a basic plan subscription
    const existingSubscription = await BasicPlanSubscription.findOne({
      where: {
        storeID,
        isActive: true,
      },
    });

    if (existingSubscription) {
      return res
        .status(400)
        .json({ error: "Store already has an active Basic Plan subscription" });
    }

    // Get subscription details
    const subscription = await Subscription.findByPk(subscriptionID);
    if (!subscription) {
      return res.status(404).json({ error: "Subscription plan not found" });
    }

    // Mock Stripe payment processing
    console.log("Processing payment with Stripe (mock)...");
    console.log("Payment method:", paymentMethod);
    console.log("Payment details:", paymentDetails);

    // Calculate subscription end date (30 days from now)
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30); // 30 days subscription

    // Create basic plan subscription
    const basicPlanSubscription = await BasicPlanSubscription.create({
      storeID,
      subscriptionID: 2, // Basic plan ID
      startDate,
      endDate,
      isActive: true,
      paymentMethod,
      paymentDetails,
    });

    // Update trial subscription status if exists
    const trialSubscription = await TrialSubscription.findOne({
      where: {
        storeID,
      },
    });

    if (trialSubscription) {
      await trialSubscription.update({
        isActive: false,
        convertedToPaid: true,
      });
    }

    // Update the store with the new subscription ID
    await store.update({
      subscriptionID: 2, // Basic plan ID
    });

    // Send confirmation email
    const emailSubject = "Subscription Upgraded Successfully";
    const emailContent = generateSubscriptionUpgradedEmail(
      businessOwner.fullName,
      store.storeName,
      subscription.subscriptionName
    );

    await sendEmail(businessOwner.email, emailSubject, emailContent);

    res.json({
      message: "Subscription upgraded successfully",
      subscriptionDetails: {
        id: subscription.subscriptionID,
        name: subscription.subscriptionName,
        planType: subscription.planType,
        price: subscription.price,
        startDate,
        endDate,
      },
      basicPlanSubscription,
    });
  } catch (error) {
    console.error("Error completing upgrade:", error);
    res.status(500).json({ error: "Failed to complete subscription upgrade" });
  }
};

// Complete premium plan upgrade
const completePremiumUpgrade = async (req, res) => {
  try {
    const { token, storeID, paymentMethod, paymentDetails } = req.body;

    if (!token || !storeID) {
      return res.status(400).json({ error: "Token and storeID are required" });
    }

    // Verify the token
    const decoded = await verifyUpgradeToken(token);

    // Check if the token is for the correct store
    if (decoded.storeID != storeID) {
      return res.status(403).json({ error: "Invalid token for this store" });
    }

    // Get store details
    const store = await Store.findByPk(storeID);
    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Get business owner details
    const businessOwner = await BusinessOwner.findByPk(decoded.businessOwnerID);
    if (!businessOwner) {
      return res.status(404).json({ error: "Business owner not found" });
    }

    // Check if store already has a premium plan subscription
    const existingSubscription = await PremiumPlanSubscription.findOne({
      where: {
        storeID,
        isActive: true,
      },
    });

    if (existingSubscription) {
      return res
        .status(400)
        .json({
          error: "Store already has an active Premium Plan subscription",
        });
    }

    // Premium plan ID is 3
    const subscriptionID = 3;

    // Get subscription details
    const subscription = await Subscription.findByPk(subscriptionID);
    if (!subscription) {
      return res.status(404).json({ error: "Subscription plan not found" });
    }

    // Mock Stripe payment processing
    console.log("Processing payment with Stripe (mock)...");
    console.log("Payment method:", paymentMethod);
    console.log("Payment details:", paymentDetails);

    // Calculate subscription end date (60 days from now for premium)
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 60); // 60 days subscription for premium

    // Create premium plan subscription
    const premiumPlanSubscription = await PremiumPlanSubscription.create({
      storeID,
      subscriptionID: 3, // Premium plan ID
      startDate,
      endDate,
      isActive: true,
      paymentMethod,
      paymentDetails,
    });

    // Update trial subscription status if exists
    const trialSubscription = await TrialSubscription.findOne({
      where: {
        storeID,
      },
    });

    if (trialSubscription) {
      await trialSubscription.update({
        isActive: false,
        convertedToPaid: true,
      });
    }

    // Update basic plan subscription status if exists
    const basicPlanSubscription = await BasicPlanSubscription.findOne({
      where: {
        storeID,
        isActive: true,
      },
    });

    if (basicPlanSubscription) {
      await basicPlanSubscription.update({
        isActive: false,
      });
    }

    // Update the store with the new subscription ID
    await store.update({
      subscriptionID: 3, // Premium plan ID
    });

    // Send confirmation email
    const emailSubject = "Subscription Upgraded to Premium Plan";
    const emailContent = generateSubscriptionUpgradedEmail(
      businessOwner.fullName,
      store.storeName,
      subscription.subscriptionName
    );

    await sendEmail(businessOwner.email, emailSubject, emailContent);

    res.json({
      message: "Subscription upgraded to Premium Plan successfully",
      subscriptionDetails: {
        id: subscription.subscriptionID,
        name: subscription.subscriptionName,
        planType: subscription.planType,
        price: subscription.price,
        startDate,
        endDate,
      },
      premiumPlanSubscription,
    });
  } catch (error) {
    console.error("Error completing premium upgrade:", error);
    res.status(500).json({ error: "Failed to complete subscription upgrade" });
  }
};

// Delete data for expired trials that weren't converted to paid
const cleanupExpiredTrials = async () => {
  try {
    const currentDate = new Date();
    const deletionDate = new Date(currentDate);
    // Set to 4 minutes after expiration for testing
    deletionDate.setMinutes(deletionDate.getMinutes() - 4);

    console.log("Current date:", currentDate);
    console.log("Looking for trials expired before:", deletionDate);

    // Find expired trials that should be deleted
    const expiredTrials = await TrialSubscription.findAll({
      where: {
        endDate: {
          [Op.lt]: deletionDate,
        },
        isActive: false,
        convertedToPaid: false,
        // Only delete trials that have received expiration notification
        expirationNotificationSent: true,
      },
      include: [
        {
          model: Store,
          as: "store",
        },
      ],
    });

    console.log(`Found ${expiredTrials.length} expired trials to clean up`);

    if (expiredTrials.length === 0) {
      console.log("No expired trials to clean up at this time");
      return 0;
    }

    // Log the trials that will be cleaned up
    for (const trial of expiredTrials) {
      console.log(
        `Will clean up trial ID: ${trial.id}, StoreID: ${trial.storeID}, EndDate: ${trial.endDate}`
      );
      if (trial.store) {
        console.log(`Associated store: ${trial.store.storeName}`);
      } else {
        console.log(`No associated store found for trial ID: ${trial.id}`);
      }
    }

    // For each expired trial, delete associated data
    let deletedCount = 0;
    for (const trial of expiredTrials) {
      try {
        // Get the store associated with this trial
        const store = trial.store || (await Store.findByPk(trial.storeID));

        if (store) {
          console.log(
            `Deleting store with ID ${store.storeID} and name "${store.storeName}"`
          );

          // Delete the store record - this should cascade to delete related data
          await store.destroy();
          console.log(`Successfully deleted store with ID ${trial.storeID}`);
          deletedCount++;
        } else {
          console.log(
            `Store with ID ${trial.storeID} not found, may have been deleted already`
          );

          // Even if store is not found, delete the trial subscription record
          await trial.destroy();
          console.log(
            `Deleted orphaned trial subscription record for ID ${trial.id}`
          );
        }
      } catch (error) {
        console.error(
          `Error deleting trial and store for Store ID ${trial.storeID}:`,
          error
        );
      }
    }

    console.log(
      `Cleaned up ${deletedCount} expired trials and their associated stores`
    );
    return deletedCount;
  } catch (error) {
    console.error("Error cleaning up expired trials:", error);
    throw error;
  }
};

// Force cleanup of all expired trials (for testing)
const forceCleanupAllExpiredTrials = async (req, res) => {
  try {
    console.log("Forcing cleanup of all expired trials...");

    const currentDate = new Date();

    // Find all expired trials regardless of other criteria
    const expiredTrials = await TrialSubscription.findAll({
      where: {
        endDate: {
          [Op.lt]: currentDate,
        },
        convertedToPaid: false,
      },
      include: [
        {
          model: Store,
          as: "store",
        },
      ],
    });

    console.log(
      `Found ${expiredTrials.length} expired trials to force clean up`
    );

    // For each expired trial, delete it and its associated store
    for (const trial of expiredTrials) {
      try {
        console.log(
          `Force cleaning up trial ID: ${trial.id}, StoreID: ${trial.storeID}, EndDate: ${trial.endDate}, IsActive: ${trial.isActive}`
        );

        // Get the store associated with this trial
        const store = await Store.findByPk(trial.storeID);

        if (store) {
          console.log(
            `Deleting store with ID ${store.storeID} and name "${store.storeName}"`
          );

          // Delete the store record
          await store.update({
            isActive: false, // Or isAuthorized: false if you don't add the new field
          });
          console.log(`Successfully deleted store with ID ${trial.storeID}`);
        } else {
          console.log(
            `Store with ID ${trial.storeID} not found, may have been deleted already`
          );
        }

        // Delete the trial subscription record
        await trial.destroy();
        console.log(
          `Successfully deleted trial subscription record for ID ${trial.id}`
        );
      } catch (error) {
        console.error(
          `Error deleting trial ID ${trial.id} and its store:, error`
        );
      }
    }

    res.json({
      message:
        "Force cleanup of expired trials and their stores completed successfully",
      deletedCount: expiredTrials.length,
    });
  } catch (error) {
    console.error("Error in force cleanup:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Manual trigger for processing notifications (for testing)
const triggerNotificationProcessing = async (req, res) => {
  try {
    console.log("🔧 Manually triggering notification processing...");
    const result = await processTrialNotifications();
    res.json({
      message: "Trial notifications processed successfully",
      stats: result,
    });
  } catch (error) {
    console.error("Error triggering notification processing:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Manual trigger for cleanup (for testing)
const triggerCleanup = async (req, res) => {
  try {
    console.log("Manually triggering expired trial cleanup...");
    const deletedCount = await cleanupExpiredTrials();
    res.json({
      message: "Expired trial cleanup completed successfully",
      deletedCount,
    });
  } catch (error) {
    console.error("Error triggering cleanup:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Test email functionality
const testEmail = async (req, res) => {
  try {
    const { email } = req.body || {};
    const testEmail = email || "test@example.com";

    console.log(`Testing email functionality to: ${testEmail}`);

    const emailSubject = "Test Email from PocketPOS";
    const emailContent = `
      <h2>Test Email</h2>
      <p>This is a test email to verify that the email service is working correctly.</p>
      <p>Sent at: ${new Date().toISOString()}</p>
    `;

    await sendEmail(testEmail, emailSubject, emailContent);

    res.json({
      message: "Test email sent successfully",
      recipient: testEmail,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error sending test email:", error);
    res
      .status(500)
      .json({ error: "Failed to send test email", details: error.message });
  }
};

// Get all trials with detailed status (for debugging)
const getAllTrialsStatus = async (req, res) => {
  try {
    const currentDate = new Date();

    const allTrials = await TrialSubscription.findAll({
      include: [
        {
          model: Store,
          as: "store",
          include: [
            {
              model: BusinessOwner,
              as: "businessOwner",
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const trialsWithStatus = allTrials.map((trial) => {
      const timeUntilExpiry = trial.endDate - currentDate;
      const minutesUntilExpiry = Math.ceil(timeUntilExpiry / (1000 * 60));

      return {
        id: trial.id,
        storeID: trial.storeID,
        storeName: trial.store?.storeName || "Unknown",
        businessOwnerEmail: trial.store?.businessOwner?.email || "Unknown",
        startDate: trial.startDate,
        endDate: trial.endDate,
        isActive: trial.isActive,
        reminderSent: trial.reminderSent,
        expirationNotificationSent: trial.expirationNotificationSent,
        convertedToPaid: trial.convertedToPaid,
        minutesUntilExpiry: minutesUntilExpiry,
        status:
          minutesUntilExpiry > 0
            ? minutesUntilExpiry <= 3
              ? "EXPIRING_SOON"
              : "ACTIVE"
            : "EXPIRED",
      };
    });

    res.json({
      message: "All trials status retrieved",
      currentTime: currentDate.toISOString(),
      totalTrials: allTrials.length,
      trials: trialsWithStatus,
    });
  } catch (error) {
    console.error("Error getting trials status:", error);
    res
      .status(500)
      .json({ error: "Failed to get trials status", details: error.message });
  }
};

// Get subscription plan features
const getPlanFeatures = async (req, res) => {
  try {
    const { subscriptionID } = req.params;

    if (!subscriptionID) {
      return res.status(400).json({ error: "Subscription ID is required" });
    }

    // Get subscription details
    const subscription = await Subscription.findByPk(subscriptionID);
    if (!subscription) {
      return res.status(404).json({ error: "Subscription plan not found" });
    }

    // Get features for this subscription
    const features = await SubscriptionFeatures.findAll({
      where: { subscriptionID: subscriptionID },
    });

    res.json({
      subscription: {
        id: subscription.subscriptionID,
        name: subscription.subscriptionName,
        price: subscription.price,
        planType: subscription.planType,
      },
      features: features,
    });
  } catch (error) {
    console.error("Error fetching plan features:", error);
    res.status(500).json({ error: "Failed to fetch plan features" });
  }
};

module.exports = {
  startTrial,
  getTrialDetails,
  cancelTrial,
  upgradeToPaid,
  processTrialNotifications,
  cleanupExpiredTrials,
  triggerNotificationProcessing,
  triggerCleanup,
  forceCleanupAllExpiredTrials,
  verifyUpgradeToken: verifyToken,
  completeUpgrade,
  getPlanFeatures,
  completePremiumUpgrade,
  testEmail,
  getAllTrialsStatus,
};

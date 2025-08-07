const Store = require("../models/store/storeModel");
const SalesPerson = require("../models/users/salesPerson/salesPersonModel");
const SubscriptionFeatures = require("../models/store/subscriptionFeaturesModel");

/**
 * Middleware to check if a store has reached its salesperson limit based on subscription
 */
const checkSalespersonLimit = async (req, res, next) => {
  try {
    // For multipart form-data, the fields are parsed by multer and available in req.body
    console.log("Request body in middleware:", req.body);

    // Get storeID from the request body
    const storeID = req.body.storeID;
    const businessOwnerID = req.user.id;

    console.log("Found storeID:", storeID);
    console.log("Business Owner ID:", businessOwnerID);

    if (!storeID) {
      return res.status(400).json({
        error: "Store ID is required",
        details: "Please provide a store ID in the request",
      });
    }

    // Get the store
    const store = await Store.findOne({
      where: {
        storeID: storeID,
        businessOwnerID: businessOwnerID,
      },
    });

    console.log("Found store:", store ? "Yes" : "No");

    if (!store) {
      return res
        .status(404)
        .json({ error: "Store not found or you don't have permission" });
    }

    // Check if store has a subscription
    console.log("Store subscription ID:", store.subscriptionID);

    if (!store.subscriptionID) {
      // If no subscription, allow the operation (might be on trial)
      console.log("No subscription ID found, allowing operation");
      return next();
    }

    // Check if this is a trial plan (ID 1) or premium plan (ID 3)
    if (store.subscriptionID === 1 || store.subscriptionID === 3) {
      console.log("Trial or Premium plan detected, no limitations apply");
      return next();
    }

    // For Basic plan (ID 2), check the salesperson limit
    if (store.subscriptionID === 2) {
      // Get the subscription feature for max salespersons
      const maxSalespersonsFeature = await SubscriptionFeatures.findOne({
        where: {
          subscriptionID: store.subscriptionID,
          featureKey: "max_salespersons",
        },
      });

      console.log(
        "Max salespersons feature:",
        maxSalespersonsFeature ? "Found" : "Not found"
      );

      if (!maxSalespersonsFeature) {
        // If no specific limit is found, allow the operation
        console.log("No max salespersons feature found, allowing operation");
        return next();
      }

      // Check if the value is "unlimited"
      if (maxSalespersonsFeature.featureValue.toLowerCase() === "unlimited") {
        console.log("Unlimited salespersons allowed, proceeding");
        return next();
      }

      // Get the maximum number of salespersons allowed
      const maxSalespersons = Number.parseInt(
        maxSalespersonsFeature.featureValue,
        10
      );
      console.log("Max salespersons allowed:", maxSalespersons);

      // Count current salespersons for this store
      const currentSalespersonCount = await SalesPerson.count({
        where: { storeID: storeID },
      });
      console.log("Current salesperson count:", currentSalespersonCount);

      // Check if adding another salesperson would exceed the limit
      if (currentSalespersonCount >= maxSalespersons) {
        console.log("Salesperson limit reached");
        return res.status(403).json({
          error: "Salesperson limit reached",
          details: `Your Basic Plan allows a maximum of ${maxSalespersons} salesperson(s). Please upgrade to Premium Plan to add more.`,
        });
      }
    }

    // If limit not reached, proceed
    console.log("Limit not reached, proceeding");
    next();
  } catch (error) {
    console.error("Error in checkSalespersonLimit middleware:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Middleware to check if a store can enable/disable business based on subscription
 */
const checkBusinessTogglePermission = async (req, res, next) => {
  try {
    const storeID = req.body.storeID || req.params.storeID;
    const action = req.body.action || req.query.action; // 'enable' or 'disable'
    const businessOwnerID = req.user.id;

    if (!storeID) {
      return res.status(400).json({ error: "Store ID is required" });
    }

    if (!action || (action !== "enable" && action !== "disable")) {
      return res
        .status(400)
        .json({ error: "Valid action (enable/disable) is required" });
    }

    // Get the store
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

    // Check if store has a subscription
    if (!store.subscriptionID) {
      return res.status(403).json({
        error: "This store does not have an active subscription",
        details: "Please upgrade to a subscription plan",
      });
    }

    // Check if this is a trial plan (ID 1) or premium plan (ID 3)
    if (store.subscriptionID === 1 || store.subscriptionID === 3) {
      console.log("Trial or Premium plan detected, all permissions granted");
      return next();
    }

    // For Basic plan (ID 2), check permissions
    if (store.subscriptionID === 2) {
      // Get the feature key based on the action
      const featureKey =
        action === "enable" ? "can_enable_business" : "can_disable_business";

      // Get the permission feature for this store's subscription
      const permissionFeature = await SubscriptionFeatures.findOne({
        where: {
          subscriptionID: store.subscriptionID,
          featureKey: featureKey,
        },
      });

      if (!permissionFeature) {
        // If no specific permission is found, deny the operation
        return res.status(403).json({
          error: `Cannot ${action} business`,
          details: `Your Basic Plan does not allow you to ${action} a business. Please upgrade to Premium Plan for this feature.`,
        });
      }

      // Check if the action is allowed
      const isAllowed = permissionFeature.featureValue.toLowerCase() === "true";

      if (!isAllowed) {
        return res.status(403).json({
          error: `Cannot ${action} business`,
          details: `Your Basic Plan does not allow you to ${action} a business. Please upgrade to Premium Plan for this feature.`,
        });
      }
    }

    // If allowed, proceed
    next();
  } catch (error) {
    console.error(`Error in checkBusinessTogglePermission middleware:`, error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Middleware to check if a store can enable/disable salesperson based on subscription
 */
const checkSalespersonTogglePermission = async (req, res, next) => {
  try {
    const storeID = req.body.storeID || req.params.storeID;
    const action = req.body.action || req.query.action; // 'enable' or 'disable'
    const businessOwnerID = req.user.id;

    if (!storeID) {
      return res.status(400).json({ error: "Store ID is required" });
    }

    if (!action || (action !== "enable" && action !== "disable")) {
      return res
        .status(400)
        .json({ error: "Valid action (enable/disable) is required" });
    }

    // Get the store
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

    // Check if store has a subscription
    if (!store.subscriptionID) {
      return res.status(403).json({
        error: "This store does not have an active subscription",
        details: "Please upgrade to a subscription plan",
      });
    }

    // Check if this is a trial plan (ID 1) or premium plan (ID 3)
    if (store.subscriptionID === 1 || store.subscriptionID === 3) {
      console.log("Trial or Premium plan detected, all permissions granted");
      return next();
    }

    // For Basic plan (ID 2), check permissions
    if (store.subscriptionID === 2) {
      // Get the feature key based on the action
      const featureKey =
        action === "enable"
          ? "can_enable_salesperson"
          : "can_disable_salesperson";

      // Get the permission feature for this store's subscription
      const permissionFeature = await SubscriptionFeatures.findOne({
        where: {
          subscriptionID: store.subscriptionID,
          featureKey: featureKey,
        },
      });

      if (!permissionFeature) {
        // If no specific permission is found, deny the operation
        return res.status(403).json({
          error: `Cannot ${action} salesperson`,
          details: `Your Basic Plan does not allow you to ${action} a salesperson. Please upgrade to Premium Plan for this feature.`,
        });
      }

      // Check if the action is allowed
      const isAllowed = permissionFeature.featureValue.toLowerCase() === "true";

      if (!isAllowed) {
        return res.status(403).json({
          error: `Cannot ${action} salesperson`,
          details: `Your Basic Plan does not allow you to ${action} a salesperson. Please upgrade to Premium Plan for this feature.`,
        });
      }
    }

    // If allowed, proceed
    next();
  } catch (error) {
    console.error(
      `Error in checkSalespersonTogglePermission middleware:`,
      error
    );
    return res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  checkSalespersonLimit,
  checkBusinessTogglePermission,
  checkSalespersonTogglePermission,
};

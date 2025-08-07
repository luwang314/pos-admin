const Subscription = require("../models/store/subscriptionModel");
const SubscriptionFeatures = require("../models/store/subscriptionFeaturesModel");
const sequelize = require("../config/db");

async function seedSubscriptions() {
  try {
    console.log("Starting subscription seeding...");

    // Create subscription plans
    const subscriptions = [
      {
        subscriptionID: 1,
        subscriptionName: "Trial Plan",
        planType: "trial",
        duration: 7, // 7 days (but we use 4 minutes for testing)
        price: 0.0,
        description: "Free trial subscription for new stores",
        isActive: true,
      },
      {
        subscriptionID: 2,
        subscriptionName: "Basic Plan",
        planType: "monthly",
        duration: 30, // 30 days
        price: 500.0, // Nu. 500
        description: "Basic subscription plan with limited features",
        isActive: true,
      },
      {
        subscriptionID: 3,
        subscriptionName: "Premium Plan",
        planType: "bimonthly",
        duration: 60, // 60 days
        price: 1000.0, // Nu. 1000
        description: "Premium subscription plan with all features",
        isActive: true,
      },
    ];

    // Create subscriptions if they don't exist
    for (const sub of subscriptions) {
      const existingSubscription = await Subscription.findByPk(
        sub.subscriptionID
      );
      if (!existingSubscription) {
        await Subscription.create(sub);
        console.log(`Created subscription: ${sub.subscriptionName}`);
      } else {
        console.log(`Subscription already exists: ${sub.subscriptionName}`);
      }
    }

    // Create subscription features
    const subscriptionFeatures = [
      // Trial Plan Features (ID: 1)
      {
        subscriptionID: 1,
        featureName: "Maximum Salespersons",
        featureKey: "max_salespersons",
        featureValue: "unlimited",
        description: "Unlimited salespersons during trial",
      },
      {
        subscriptionID: 1,
        featureName: "Can Enable Business",
        featureKey: "can_enable_business",
        featureValue: "true",
        description: "Can enable business during trial",
      },
      {
        subscriptionID: 1,
        featureName: "Can Disable Business",
        featureKey: "can_disable_business",
        featureValue: "true",
        description: "Can disable business during trial",
      },
      {
        subscriptionID: 1,
        featureName: "Can Enable Salesperson",
        featureKey: "can_enable_salesperson",
        featureValue: "true",
        description: "Can enable salesperson during trial",
      },
      {
        subscriptionID: 1,
        featureName: "Can Disable Salesperson",
        featureKey: "can_disable_salesperson",
        featureValue: "true",
        description: "Can disable salesperson during trial",
      },

      // Basic Plan Features (ID: 2)
      {
        subscriptionID: 2,
        featureName: "Maximum Salespersons",
        featureKey: "max_salespersons",
        featureValue: "1",
        description: "Maximum 1 salesperson for basic plan",
      },
      {
        subscriptionID: 2,
        featureName: "Can Enable Business",
        featureKey: "can_enable_business",
        featureValue: "false",
        description: "Cannot enable business on basic plan",
      },
      {
        subscriptionID: 2,
        featureName: "Can Disable Business",
        featureKey: "can_disable_business",
        featureValue: "false",
        description: "Cannot disable business on basic plan",
      },
      {
        subscriptionID: 2,
        featureName: "Can Enable Salesperson",
        featureKey: "can_enable_salesperson",
        featureValue: "false",
        description: "Cannot enable salesperson on basic plan",
      },
      {
        subscriptionID: 2,
        featureName: "Can Disable Salesperson",
        featureKey: "can_disable_salesperson",
        featureValue: "false",
        description: "Cannot disable salesperson on basic plan",
      },

      // Premium Plan Features (ID: 3)
      {
        subscriptionID: 3,
        featureName: "Maximum Salespersons",
        featureKey: "max_salespersons",
        featureValue: "unlimited",
        description: "Unlimited salespersons for premium plan",
      },
      {
        subscriptionID: 3,
        featureName: "Can Enable Business",
        featureKey: "can_enable_business",
        featureValue: "true",
        description: "Can enable business on premium plan",
      },
      {
        subscriptionID: 3,
        featureName: "Can Disable Business",
        featureKey: "can_disable_business",
        featureValue: "true",
        description: "Can disable business on premium plan",
      },
      {
        subscriptionID: 3,
        featureName: "Can Enable Salesperson",
        featureKey: "can_enable_salesperson",
        featureValue: "true",
        description: "Can enable salesperson on premium plan",
      },
      {
        subscriptionID: 3,
        featureName: "Can Disable Salesperson",
        featureKey: "can_disable_salesperson",
        featureValue: "true",
        description: "Can disable salesperson on premium plan",
      },
    ];

    // Create features if they don't exist
    for (const feature of subscriptionFeatures) {
      const existingFeature = await SubscriptionFeatures.findOne({
        where: {
          subscriptionID: feature.subscriptionID,
          featureKey: feature.featureKey,
        },
      });

      if (!existingFeature) {
        await SubscriptionFeatures.create(feature);
        console.log(
          `Created feature: ${feature.featureName} for subscription ${feature.subscriptionID}`
        );
      } else {
        console.log(
          `Feature already exists: ${feature.featureName} for subscription ${feature.subscriptionID}`
        );
      }
    }

    console.log("Subscription seeding completed successfully");
    return { success: true };
  } catch (error) {
    console.error("Error seeding subscriptions:", error);
    return { success: false, error: error.message };
  }
}

module.exports = seedSubscriptions;

// If this script is run directly, execute the seeding function
if (require.main === module) {
  (async () => {
    try {
      await sequelize.authenticate();
      console.log("Database connection established");

      const result = await seedSubscriptions();

      if (result.success) {
        console.log("Seeding completed successfully");
      } else {
        console.error("Seeding failed:", result.error);
      }

      process.exit(0);
    } catch (error) {
      console.error("Unhandled error during seeding:", error);
      process.exit(1);
    }
  })();
}

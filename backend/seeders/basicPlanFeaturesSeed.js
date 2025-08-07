const SubscriptionFeatures = require("../models/store/subscriptionFeaturesModel");
const sequelize = require("../config/db");

async function seedBasicPlanFeatures() {
  try {
    console.log("Starting basic plan features seeding...");

    const basicPlanID = 2;

    // Define the basic plan features
    const basicPlanFeatures = [
      {
        subscriptionID: basicPlanID,
        featureName: "Maximum Salespersons",
        featureKey: "max_salespersons",
        featureValue: "1",
        description:
          "Maximum number of salespersons allowed per store on the basic plan",
      },
    ];

    // Check if features already exist
    const existingFeatures = await SubscriptionFeatures.findOne({
      where: {
        subscriptionID: basicPlanID,
        featureKey: "max_salespersons",
      },
    });

    if (!existingFeatures) {
      // Create the features
      await SubscriptionFeatures.bulkCreate(basicPlanFeatures);
      console.log("Basic plan features created successfully");
    } else {
      console.log("Basic plan features already exist");
    }

    return { success: true };
  } catch (error) {
    console.error("Error seeding basic plan features:", error);
    return { success: false, error: error.message };
  }
}

// Export the function for use in other files
module.exports = seedBasicPlanFeatures;

// If this script is run directly, execute the seeding function
if (require.main === module) {
  (async () => {
    try {
      await sequelize.authenticate();
      console.log("Database connection established");

      const result = await seedBasicPlanFeatures();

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

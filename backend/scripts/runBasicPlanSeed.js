const seedBasicPlanFeatures = require("../seeders/basicPlanFeaturesSeed");
const sequelize = require("../config/db");

async function runSeed() {
  try {
    await sequelize.authenticate();
    console.log("Database connection established");

    console.log("Running basic plan features seed...");
    const result = await seedBasicPlanFeatures();

    if (result.success) {
      console.log("Seeding completed successfully");
    } else {
      console.error("Seeding failed:", result.error);
    }

    console.log("All seeds completed");
    process.exit(0);
  } catch (error) {
    console.error("Error running seeds:", error);
    process.exit(1);
  }
}

runSeed();

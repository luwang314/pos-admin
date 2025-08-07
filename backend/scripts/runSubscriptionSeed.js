const seedSubscriptions = require("../seeders/subscriptionSeed");
const sequelize = require("../config/db");

async function runSeed() {
  try {
    await sequelize.authenticate();
    console.log("Database connection established");

    console.log("Running subscription seed...");
    const result = await seedSubscriptions();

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

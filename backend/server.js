const { app, httpServer } = require("./app");
require("dotenv").config();

// Import Sequelize instance
const sequelize = require("./config/db");

const port = process.env.PORT;

const {
  scheduleNotificationProcessing,
  scheduleCleanup,
} = require("./utils/subscriptionCron");

async function connectToDatabase(retries = 3, delay = 5000) {
  for (let i = 0; i < retries; i++) {
    try {
      await sequelize.authenticate();
      console.log("✅ Connected to the PostgreSQL database.");
      return true;
    } catch (error) {
      console.error(
        `❌ Database connection attempt ${i + 1} failed:`,
        error.message
      );
      if (i < retries - 1) {
        console.log(`Retrying in ${delay / 1000} seconds...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  return false;
}

async function startServer() {
  try {
    // Try to connect to database with retries
    const connected = await connectToDatabase();
    if (!connected) {
      throw new Error("Failed to connect to database after multiple attempts");
    }

    // Only sync if in development
    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: false, force: false });
      console.log("✅ All models synced to the database.");
    }

    // Start the server
    httpServer.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
      scheduleNotificationProcessing();
      scheduleCleanup();
      console.log("✅ Scheduled tasks started");
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    // Log more details about the error
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
}

startServer();

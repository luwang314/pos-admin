const cron = require("node-cron");
const {
  processTrialNotifications,
  cleanupExpiredTrials,
} = require("../controllers/store/subscriptionController");

// Schedule the notification processing to run every 30 seconds for better testing
const scheduleNotificationProcessing = () => {
  console.log(
    "📅 Scheduling trial notification processing to run every 30 seconds"
  );

  // Run every 30 seconds for testing (change to "*/5 * * * *" for every 5 minutes in production)
  cron.schedule("*/30 * * * * *", async () => {
    console.log("⏰ Running scheduled trial notification processing...");
    try {
      const result = await processTrialNotifications();
      if (result.reminders > 0 || result.expirations > 0) {
        console.log("✅ Scheduled notification processing completed:", result);
      } else {
        console.log("ℹ  No notifications needed at this time");
      }
    } catch (error) {
      console.error("❌ Error in scheduled notification processing:", error);
    }
  });
};

// Schedule the cleanup to run every 2 minutes
const scheduleCleanup = () => {
  console.log("📅 Scheduling expired trial cleanup to run every 2 minutes");

  cron.schedule("*/2 * * * *", async () => {
    console.log("⏰ Running scheduled expired trial cleanup...");
    try {
      const deletedCount = await cleanupExpiredTrials();
      if (deletedCount > 0) {
        console.log("✅ Scheduled cleanup completed, deleted:", deletedCount);
      } else {
        console.log("ℹ  No expired trials to clean up at this time");
      }
    } catch (error) {
      console.error("❌ Error in scheduled cleanup:", error);
    }
  });
};

// Initialize all cron jobs
const initializeCronJobs = () => {
  console.log("🚀 Initializing subscription cron jobs...");
  scheduleNotificationProcessing();
  scheduleCleanup();
  console.log("✅ All cron jobs initialized successfully");
};

module.exports = {
  scheduleNotificationProcessing,
  scheduleCleanup,
  initializeCronJobs,
};

const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "postgres",
    port: process.env.DB_PORT,
    dialectOptions: {
      ssl: {
        require: process.env.NODE_ENV === "production",
        rejectUnauthorized: false,
      },
      connectTimeout: 30000,
    },
    logging: console.log,
    pool: {
      max: 20,
      min: 5,
      acquire: 60000,
      idle: 30000,
    },
    retry: {
      match: [
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
        /TimeoutError/,
      ],
      max: 5,
    },
  }
);

// Function to sync all models
const syncDatabase = async () => {
  try {
    // Test the connection
    await sequelize.authenticate();
    console.log("Database connection has been established successfully.");

    // Sync all models
    await sequelize.sync({ alter: true }); // This will alter tables to match models
    console.log("All models were synchronized successfully.");
  } catch (error) {
    console.error("Unable to sync the database:", error);
  }
};

// Call sync function
syncDatabase();

module.exports = sequelize;

const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");
const BusinessOwner = require("./businessOwnerModel");

const Feedback = sequelize.define(
  "Feedback",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    business: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    businessOwnerId: {
      type: DataTypes.INTEGER, // Match BusinessOwner's id type
      allowNull: true,
    },
    // Removed the image field
  },
  {
    tableName: "feedbacks",
    timestamps: true,
  }
);

// Define association with BusinessOwner
Feedback.belongsTo(BusinessOwner, { foreignKey: "businessOwnerId" });
BusinessOwner.hasMany(Feedback, { foreignKey: "businessOwnerId" });

module.exports = Feedback;

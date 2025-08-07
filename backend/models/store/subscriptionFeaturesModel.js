const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const SubscriptionFeatures = sequelize.define(
  "subscriptionFeatures",
  {
    featureID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    subscriptionID: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    featureName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    featureKey: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    featureValue: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = SubscriptionFeatures;

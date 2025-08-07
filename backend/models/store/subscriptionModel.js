const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const Subscription = sequelize.define(
  "subscription",
  {
    subscriptionID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    subscriptionName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // planType: {
    //   // type: DataTypes.ENUM("trial", "monthly", "bimonthly", "yearly"),
    //   allowNull: false,
    //   defaultValue: "monthly",
    // },
    duration: {
      type: DataTypes.INTEGER, // Duration in days
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Subscription;

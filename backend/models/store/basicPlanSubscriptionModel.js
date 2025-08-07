const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const Store = require("./storeModel");
const Subscription = require("./subscriptionModel");

const BasicPlanSubscription = sequelize.define(
  "basicPlanSubscription",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    storeID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Store,
        key: "storeID",
      },
      onDelete: "CASCADE",
    },
    subscriptionID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Subscription,
        key: "subscriptionID",
      },
      onDelete: "CASCADE",
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentDetails: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

// Define relationship: A basic plan subscription belongs to a store
BasicPlanSubscription.belongsTo(Store, {
  foreignKey: "storeID",
  as: "store",
});

// Define relationship: A basic plan subscription belongs to a subscription
BasicPlanSubscription.belongsTo(Subscription, {
  foreignKey: "subscriptionID",
  as: "subscription",
});

module.exports = BasicPlanSubscription;

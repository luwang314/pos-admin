const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const Store = require("./storeModel");
const Subscription = require("./subscriptionModel");

const PremiumPlanSubscription = sequelize.define(
  "premiumPlanSubscription",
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
    autoRenew: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    timestamps: true,
  }
);

// Define relationship: A premium plan subscription belongs to a store
PremiumPlanSubscription.belongsTo(Store, {
  foreignKey: "storeID",
  as: "store",
});

Store.hasOne(PremiumPlanSubscription, {
  foreignKey: "storeID",
  as: "premiumPlanSubscription",
});

// Define relationship: A premium plan subscription belongs to a subscription plan
PremiumPlanSubscription.belongsTo(Subscription, {
  foreignKey: "subscriptionID",
  as: "subscription",
});

module.exports = PremiumPlanSubscription;

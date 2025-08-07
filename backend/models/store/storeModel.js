const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const BusinessOwner = require("../users/businessOwner/businessOwnerModel");
const Subscription = require("../store/subscriptionModel"); // Import Subscription model

const Store = sequelize.define(
  "store",
  {
    storeID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    storeName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    storeType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    licenseImage: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    licenseNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    websiteURL: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    storeContactNumber: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    storeEmail: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    logo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isAuthorized: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    // New Stripe-related fields
    stripeAccountId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    stripeOnboardingStatus: {
      type: DataTypes.ENUM("incomplete", "complete", "pending"),
      defaultValue: "incomplete",
    },
    bankAccountLinked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    stripeAccountStatus: {
      type: DataTypes.ENUM("active", "restricted", "rejected"),
      defaultValue: "restricted",
    },
    stripePublishableKey: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    businessOwnerID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: BusinessOwner,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    subscriptionID: {
      type: DataTypes.INTEGER,
      allowNull: true, // Optional: A store may or may not have a subscription
      references: {
        model: Subscription,
        key: "subscriptionID",
      },
      onDelete: "SET NULL", // If the subscription is deleted, set the store's subscriptionID to null
    },
  },
  {
    timestamps: true,
  }
);

BusinessOwner.hasMany(Store, {
  foreignKey: "businessOwnerID", // ✅ Correct: store.businessOwnerID references businessOwner.id
  onDelete: "CASCADE",
});
Store.belongsTo(BusinessOwner, {
  foreignKey: "businessOwnerID", // ✅ Correct: Matches the foreign key
});

// Store has one Subscription
Store.belongsTo(Subscription, {
  foreignKey: "subscriptionID",
  onDelete: "SET NULL",
});

module.exports = Store;

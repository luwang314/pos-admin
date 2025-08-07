const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const Store = require("./storeModel");

const TrialSubscription = sequelize.define(
  "trialSubscription",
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
    reminderSent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    expirationNotificationSent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    convertedToPaid: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
  }
);

// Define relationship: A trial subscription belongs to a store
TrialSubscription.belongsTo(Store, {
  foreignKey: "storeID",
  as: "store",
});

// Define relationship: A store can have one trial subscription
Store.hasOne(TrialSubscription, {
  foreignKey: "storeID",
  as: "trialSubscription",
});

module.exports = TrialSubscription;

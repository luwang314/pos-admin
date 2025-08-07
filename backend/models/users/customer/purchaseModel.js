const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");
const Customer = require("../customer/customerModel");
const Store = require("../../store/storeModel");
const PurchaseItem = require("./purchaseItemModel");
const SalesPerson = require("../salesPerson/salesPersonModel");

const Purchase = sequelize.define(
  "purchases",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Allow anonymous customers
      references: {
        model: Customer,
        key: "id",
      },
      onDelete: "SET NULL",
    },
    storeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Store,
        key: "storeID",
      },
      onDelete: "CASCADE",
    },
    salesPersonId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: SalesPerson,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    paymentMethod: {
      type: DataTypes.ENUM("cash", "mobile_banking"),
      allowNull: true,
    },
    paymentIntentId: {
      type: DataTypes.STRING,
      allowNull: true, // Nullable for cash payments
    },
    journalNumber: {
      type: DataTypes.STRING,
      allowNull: true, // Required for mobile_banking
      validate: {
        len: [0, 50], // Max 50 characters
      },
    },
    status: {
      type: DataTypes.ENUM("pending", "completed", "failed", "refunded"),
      defaultValue: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Associations
Purchase.belongsTo(Customer, {
  foreignKey: "customerId",
  onDelete: "SET NULL",
});
Purchase.belongsTo(Store, { foreignKey: "storeId", onDelete: "CASCADE" });
Purchase.belongsTo(SalesPerson, {
  foreignKey: "salesPersonId",
  onDelete: "CASCADE",
});
Purchase.hasMany(PurchaseItem, {
  foreignKey: "purchaseId",
  onDelete: "CASCADE",
});
PurchaseItem.belongsTo(Purchase, { foreignKey: "purchaseId" });

module.exports = Purchase;

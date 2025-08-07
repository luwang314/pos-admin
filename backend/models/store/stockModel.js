const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const SalesPerson = require("../users/salesPerson/salesPersonModel");
const Store = require("./storeModel");

const Stock = sequelize.define(
  "stock",
  {
    stockID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    importTax: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    transportationCost: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    miscelleneousExpense: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    salesPersonID: {
      type: DataTypes.INTEGER,
      allowNull: true, // Allows stock to exist without a salesperson (partial participation)
      references: {
        model: SalesPerson,
        key: "id",
      },
      onDelete: "SET NULL", // If SalesPerson is deleted, set salesPersonID to null in Stock
    },
    storeID: {
      type: DataTypes.INTEGER,
      allowNull: false, // Make it non-nullable now
      references: {
        model: Store,
        key: "storeID",
      },
      onDelete: "CASCADE",
    },
    productsTotal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    totalCost: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Add relationship: A salesperson can add many stocks
SalesPerson.hasMany(Stock, {
  foreignKey: "salesPersonID", // Foreign key in Stock model
  onDelete: "SET NULL", // When a salesperson is deleted, set stock's salesPersonID to null
});

// Define Many-to-One Relationship with SalesPerson
Stock.belongsTo(SalesPerson, {
  foreignKey: "salesPersonID", // Foreign key in Stock model
});

// Add relationship: A store can have many stocks
Store.hasMany(Stock, {
  foreignKey: "storeID",
  onDelete: "CASCADE",
});

Stock.belongsTo(Store, {
  foreignKey: "storeID",
});

module.exports = Stock;

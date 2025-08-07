const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const Store = require("../store/storeModel");
const Stock = require("../store/stockModel");
const SalesPerson = require("../users/salesPerson/salesPersonModel");

const Product = sequelize.define(
  "product",
  {
    productID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    productName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    buyingPrice: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    sellingPrice: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    productImage: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    measurement: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "unit",
    },
    storeID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Store,
        key: "storeID",
      },
      onDelete: "SET NULL",
    },
    stockID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Stock,
        key: "stockID",
      },
      onDelete: "SET NULL",
    },
    salesPersonID: {
      type: DataTypes.INTEGER,
      allowNull: true, // Optional: Can be null if the product isn't assigned to any salesperson yet
      references: {
        model: SalesPerson,
        key: "id",
      },
      onDelete: "SET NULL", // If the salesperson is deleted, set the relationship to null
    },
  },
  {
    timestamps: true,
  }
);

// Define Relationships
Store.hasMany(Product, { foreignKey: "storeID", onDelete: "SET NULL" });
Product.belongsTo(Store, { foreignKey: "storeID" });

Stock.hasMany(Product, {
  foreignKey: "stockID",
  onDelete: "SET NULL",
});
Product.belongsTo(Stock, { foreignKey: "stockID" });

// Add relationship: A salesperson can add many products
SalesPerson.hasMany(Product, {
  foreignKey: "salesPersonID",
  onDelete: "SET NULL",
});
Product.belongsTo(SalesPerson, { foreignKey: "salesPersonID" });

module.exports = Product;

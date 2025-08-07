const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");
const Product = require("../../shared/productModel");

const PurchaseItem = sequelize.define(
  "purchaseItem",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    purchaseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "purchases", // Reference the table name directly
        key: "id",
      },
    },
    productId: {
      type: DataTypes.INTEGER,
      references: {
        model: Product,
        key: "productID",
      },
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    priceAtPurchase: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

// Define relationship with Product
Product.hasMany(PurchaseItem, {
  foreignKey: "productId",
  onDelete: "CASCADE",
});

PurchaseItem.belongsTo(Product, {
  foreignKey: "productId",
});

module.exports = PurchaseItem;

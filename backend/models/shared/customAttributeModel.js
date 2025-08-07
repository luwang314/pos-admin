const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const Product = require("./productModel"); // Import Product model

const CustomAttribute = sequelize.define(
  "customAttribute",
  {
    attributeID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    attributeName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    attributeValue: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    productID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: "productID",
      },
      onDelete: "CASCADE", // Delete attributes if the product is deleted
    },
  },
  {
    timestamps: true,
  }
);

// Define One-to-Many Relationship
Product.hasMany(CustomAttribute, { foreignKey: "productID" });
CustomAttribute.belongsTo(Product, { foreignKey: "productID" });

module.exports = CustomAttribute;

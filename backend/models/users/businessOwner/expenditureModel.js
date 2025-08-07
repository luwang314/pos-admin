const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");
const BusinessOwner = require("../businessOwner/businessOwnerModel");

const Expenditure = sequelize.define(
  "Expenditure",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    rent: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    utility: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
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
    date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Expenditure;

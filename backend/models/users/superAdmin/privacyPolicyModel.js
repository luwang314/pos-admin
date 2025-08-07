const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");

const PrivacyPolicy = sequelize.define(
  "PrivacyPolicy",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    pdfUrl: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = PrivacyPolicy;

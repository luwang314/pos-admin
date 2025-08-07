const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");

const Terms = sequelize.define(
  "Terms",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cloudinaryId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    publicUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  { timestamps: true }
);

module.exports = Terms;

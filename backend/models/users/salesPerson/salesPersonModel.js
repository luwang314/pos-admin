const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");
const BusinessOwner = require("../businessOwner/businessOwnerModel");
const Store = require("../../store/storeModel"); // Import Store model

const SalesPerson = sequelize.define(
  "salesPerson",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    salary: {
      type: DataTypes.DECIMAL,
      allowNull: false,
    },
    commission: {
      type: DataTypes.DECIMAL,
      allowNull: false,
    },
    profileImage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    contactNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    shiftTimeStart: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    shiftTimeEnd: {
      type: DataTypes.TIME,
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
    storeID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Store,
        key: "storeID",
      },
      onDelete: "CASCADE",
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false, // Initially false until email is verified
    },
    verificationToken: {
      type: DataTypes.STRING,
      allowNull: true, // Stores verification token
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: "salesPerson",
    },
    isEnabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true, // Salesperson is enabled by default
    },
  },
  {
    timestamps: true,
  }
);

// Relationships
BusinessOwner.hasMany(SalesPerson, {
  foreignKey: "businessOwnerID",
  onDelete: "CASCADE",
});
SalesPerson.belongsTo(BusinessOwner, { foreignKey: "businessOwnerID" });

Store.hasMany(SalesPerson, { foreignKey: "storeID", onDelete: "CASCADE" });
SalesPerson.belongsTo(Store, { foreignKey: "storeID" });

module.exports = SalesPerson;

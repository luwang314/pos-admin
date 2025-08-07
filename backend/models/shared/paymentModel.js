const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");
const Customer = require("../users/customer/customerModel"); // Import Customer model

const Payment = sequelize.define(
  "payment",
  {
    paymentID: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      primaryKey: true,
    },
    amount: {
      type: DataTypes.DECIMAL,
      allowNull: false,
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "completed", "failed", "refunded"),
      allowNull: false,
      defaultValue: "pending",
    },
    transactionID: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },
    payerID: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    payerEmail: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { isEmail: true },
    },
    contactNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    timestamps: true,
  }
);

// Relationship: One Customer has Many Payments
Customer.hasMany(Payment, {
  foreignKey: "customerID",
  onDelete: "CASCADE", // If a customer is deleted, their payments are deleted
});

Payment.belongsTo(Customer, {
  foreignKey: "customerID",
  allowNull: false, // Total participation (every Payment must have a Customer)
});

module.exports = Payment;

const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const { v4: uuidv4 } = require("uuid");
const Store = require("./store/storeModel");
const SalesPerson = require("./users/salesPerson/salesPersonModel");

const Connection = sequelize.define(
  "Connection",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: () => uuidv4(),
      primaryKey: true,
    },
    storeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Store,
        key: "storeID",
      },
    },
    salesPersonId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: SalesPerson,
        key: "id",
      },
    },
    pairingCode: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    status: {
      type: DataTypes.ENUM("PENDING", "CONNECTED", "DISCONNECTED"),
      defaultValue: "PENDING",
    },
    socketId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

// Define associations
Connection.belongsTo(Store, {
  foreignKey: "storeId",
  targetKey: "storeID",
});

Connection.belongsTo(SalesPerson, {
  foreignKey: "salesPersonId",
  targetKey: "id",
});

module.exports = Connection;
 
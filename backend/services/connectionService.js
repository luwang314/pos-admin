const Connection = require("../models/Connection");
const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");

const generatePairingCode = async (storeId, salesPersonId) => {
  // Generate a random 6-character code
  const rawPairingCode = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();

  // Hash the pairing code
  const hashedCode = await bcrypt.hash(rawPairingCode, 10);

  // Set expiration time to 5 minutes from now
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  // Delete any existing pending connections for this store/salesperson
  await Connection.destroy({
    where: {
      storeId,
      salesPersonId,
      status: {
        [Op.in]: ["PENDING", "CONNECTED"],
      },
    },
  });

  // Create new connection record with hashed code
  const connection = await Connection.create({
    storeId,
    salesPersonId,
    pairingCode: hashedCode,
    expiresAt,
  });

  // Return the raw code to the user, but store the hashed version
  return {
    ...connection.toJSON(),
    pairingCode: rawPairingCode,
  };
};

const validatePairingCode = async (pairingCode) => {
  // Find all pending connections that haven't expired
  const connections = await Connection.findAll({
    where: {
      status: "PENDING",
      expiresAt: {
        [Op.gt]: new Date(),
      },
    },
  });

  // Check each connection's hashed code
  for (const connection of connections) {
    const isValid = await bcrypt.compare(pairingCode, connection.pairingCode);
    if (isValid) {
      return connection;
    }
  }

  throw new Error("Invalid or expired pairing code");
};

const establishConnection = async (connectionId, socketId) => {
  const connection = await Connection.findByPk(connectionId);
  if (!connection) {
    throw new Error("Connection not found");
  }

  connection.status = "CONNECTED";
  connection.socketId = socketId;
  await connection.save();

  return connection;
};

const disconnect = async (connectionId) => {
  const connection = await Connection.findByPk(connectionId);
  if (!connection) {
    throw new Error("Connection not found");
  }

  connection.status = "DISCONNECTED";
  connection.socketId = null;
  await connection.save();

  return connection;
};

const cleanupExpiredConnections = async () => {
  await Connection.update(
    { status: "DISCONNECTED" },
    {
      where: {
        status: "PENDING",
        expiresAt: {
          [Op.lt]: new Date(),
        },
      },
    }
  );
};

module.exports = {
  generatePairingCode,
  validatePairingCode,
  establishConnection,
  disconnect,
  cleanupExpiredConnections,
};

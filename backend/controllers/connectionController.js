const ConnectionService = require("../services/connectionService");

const generatePairingCode = async (req, res) => {
  try {
    const { storeId } = req.params;
    const salesPersonId = req.user.id;

    const connection = await ConnectionService.generatePairingCode(
      storeId,
      salesPersonId
    );

    res.json({
      success: true,
      data: {
        pairingCode: connection.pairingCode,
        expiresAt: connection.expiresAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const validatePairingCode = async (req, res) => {
  try {
    const { pairingCode } = req.body;

    const connection = await ConnectionService.validatePairingCode(pairingCode);

    res.json({
      success: true,
      data: {
        connectionId: connection.id,
        storeId: connection.storeId,
        salesPersonId: connection.salesPersonId,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const establishConnection = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const socketId = req.body.socketId; // Optional socket ID for real-time features

    const connection = await ConnectionService.establishConnection(
      connectionId,
      socketId
    );

    res.json({
      success: true,
      data: {
        connectionId: connection.id,
        status: connection.status,
        storeId: connection.storeId,
        salesPersonId: connection.salesPersonId,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const disconnect = async (req, res) => {
  try {
    const { connectionId } = req.params;

    await ConnectionService.disconnect(connectionId);

    res.json({
      success: true,
      message: "Disconnected successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  generatePairingCode,
  validatePairingCode,
  establishConnection,
  disconnect,
};

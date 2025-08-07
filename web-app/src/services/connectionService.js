import axios from "axios";
import socketService from "./socketService";

const API_URL = "http://10.9.91.200:8082/api";

export const validatePairingCode = async (pairingCode) => {
  try {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      throw new Error("Authentication required");
    }

    const response = await axios.post(
      `${API_URL}/connections/validate`,
      { pairingCode },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    if (response.data.success && response.data.data.connectionId) {
      await establishConnection(response.data.data.connectionId);

      let retries = 3;
      let lastError = null;

      while (retries > 0) {
        try {
          if (!socketService.socket?.connected) {
            console.log("Socket not connected, connecting now...");
            await socketService.connect();
          }
          break;
        } catch (error) {
          console.error(
            `Socket connection attempt failed (${retries} retries left):`,
            error
          );
          lastError = error;
          retries--;
          if (retries > 0) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
          }
        }
      }

      if (!socketService.socket?.connected) {
        console.error("Socket connection failed after retries:", lastError);
      } else {
        console.log("Socket connected, establishing connection...");
        socketService.establishConnection({
          connectionId: response.data.data.connectionId,
        });
      }
    }

    return response.data;
  } catch (error) {
    console.error("Error validating pairing code:", error);
    throw new Error(
      error.response?.data?.message ||
        `Failed to validate pairing code: ${error.message}`
    );
  }
};

export const establishConnection = async (connectionId) => {
  try {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      throw new Error("Authentication required");
    }

    const response = await axios.post(
      `${API_URL}/connections/${connectionId}/establish`,
      {},
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error establishing connection:", error);
    throw new Error(
      error.response?.data?.message ||
        `Failed to establish connection: ${error.message}`
    );
  }
};

export const disconnect = async (connectionId) => {
  try {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      throw new Error("Authentication required");
    }

    if (socketService.socket?.connected) {
      socketService.disconnectConnection(connectionId);
    }

    const response = await axios.delete(
      `${API_URL}/connections/${connectionId}`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error disconnecting:", error);
    throw new Error(
      error.response?.data?.message || `Failed to disconnect: ${error.message}`
    );
  }
};

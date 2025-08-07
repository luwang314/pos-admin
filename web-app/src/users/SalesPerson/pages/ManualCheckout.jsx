import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  validateCode,
  disconnectConnection,
  handleConnectionStatus,
} from "../../../store/connectionSlice";
import socketService from "../../../services/socketService";
import Colors from "../../../constants/Colors";
import { toast } from "react-hot-toast";

const ManualCheckout = () => {
  const dispatch = useDispatch();
  const { isConnected, connectionId, loading, error } = useSelector(
    (state) => state.connection
  );
  const [pairingCode, setPairingCode] = useState("");
  const [currentTransaction, setCurrentTransaction] = useState({
    items: [],
    total: 0,
  });

  useEffect(() => {
    // Connect to socket server when component mounts
    socketService.connect();

    // Add listener for connection status
    const handleSocketConnectionStatus = (data) => {
      console.log("Connection status update:", data);
      dispatch(handleConnectionStatus(data));
    };

    socketService.addListener(
      "connection:status",
      handleSocketConnectionStatus
    );

    // Cleanup on unmount
    return () => {
      socketService.removeListener(
        "connection:status",
        handleSocketConnectionStatus
      );
      socketService.disconnect();
    };
  }, [dispatch]);

  const handleConnect = async () => {
    if (!pairingCode || pairingCode.length !== 6) {
      toast.error("Please enter a valid 8-digit pairing code");
      return;
    }
    dispatch(validateCode(pairingCode));
  };

  return (
    <div className="p-6">
      {/* Connection Status */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold mb-2">Connection Status</h2>
            <p className="text-gray-600">
              {isConnected
                ? "Connected to mobile device"
                : "Not connected to mobile device"}
            </p>
          </div>
          <div
            className={`px-4 py-2 rounded-full ${
              isConnected
                ? "bg-green-500 text-white"
                : "bg-yellow-500 text-white"
            }`}
          >
            {isConnected ? "Connected" : "Disconnected"}
          </div>
        </div>
      </div>

      {/* Pairing Code Section */}
      {!isConnected && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Pairing Code</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value)}
                placeholder="Enter 6-digit code from mobile"
                className="w-full p-2 border rounded"
                maxLength={6}
              />
            </div>
            <button
              onClick={handleConnect}
              disabled={loading}
              className={`px-4 py-2 rounded text-white ${
                loading ? "bg-gray-400" : "bg-green-500"
              } cursor-pointer`}
            >
              {loading ? "Connecting..." : "Connect"}
            </button>
          </div>
          {error && <p className="text-red-500 mt-2">{error}</p>}
        </div>
      )}

      {/* Current Transaction */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4">Current Transaction</h2>
        {currentTransaction.items.length === 0 ? (
          <p className="text-gray-600">Waiting for products to be scanned...</p>
        ) : (
          <div>
            {/* Transaction items will be listed here */}
            <div className="border-t mt-4 pt-4">
              <div className="flex justify-between font-semibold">
                <span>Total:</span>
                <span>${currentTransaction.total.toFixed(2)}</span>
              </div>
              <button
                className="w-full mt-4 px-4 py-2 rounded text-white"
                style={{ backgroundColor: Colors.primary500 }}
              >
                Process Payment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManualCheckout;

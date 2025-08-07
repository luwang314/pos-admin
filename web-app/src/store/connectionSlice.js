import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { validatePairingCode, disconnect } from "../services/connectionService";
import { toast } from "react-toastify";

// Load initial state from localStorage
const loadInitialState = () => {
  try {
    const savedState = localStorage.getItem("connectionState");
    if (savedState) {
      const parsed = JSON.parse(savedState);
      return { ...parsed, version: parsed.version || Date.now() };
    }
  } catch (error) {
    console.error("Error loading connection state:", error);
  }
  return {
    isConnected: false,
    connectionId: null,
    storeId: null,
    error: null,
    loading: false,
    version: Date.now(),
  };
};

// Validate pairing code
export const validateCode = createAsyncThunk(
  "connection/validateCode",
  async (pairingCode, { rejectWithValue }) => {
    try {
      const response = await validatePairingCode(pairingCode);
      return response.data;
    } catch (error) {
      const message = error.message || "Failed to validate pairing code";
      return rejectWithValue(message);
    }
  }
);

// Disconnect
export const disconnectConnection = createAsyncThunk(
  "connection/disconnect",
  async (connectionId, { rejectWithValue }) => {
    try {
      const response = await disconnect(connectionId);
      return response.data;
    } catch (error) {
      const message = error.message || "Failed to disconnect";
      return rejectWithValue(message);
    }
  }
);

const connectionSlice = createSlice({
  name: "connection",
  initialState: loadInitialState(),
  reducers: {
    setConnectionState: (state, action) => {
      state.isConnected = action.payload.isConnected;
      state.connectionId = action.payload.connectionId;
      state.storeId = action.payload.storeId;
      state.version = Date.now();
      localStorage.setItem("connectionState", JSON.stringify(state));
    },
    clearConnectionError: (state) => {
      state.error = null;
    },
    handleConnectionStatus: (state, action) => {
      const { type, connectionId, storeId } = action.payload;
      if (type === "DISCONNECTED") {
        state.isConnected = false;
        state.connectionId = null;
        state.storeId = null;
        state.version = Date.now();
        localStorage.removeItem("connectionState");
      } else if (type === "CONNECTED") {
        state.isConnected = true;
        state.connectionId = connectionId;
        state.storeId = storeId;
        state.version = Date.now();
        localStorage.setItem("connectionState", JSON.stringify(state));
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(validateCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(validateCode.fulfilled, (state, action) => {
        state.loading = false;
        state.isConnected = true;
        state.connectionId = action.payload.connectionId;
        state.storeId = action.payload.storeId;
        state.version = Date.now();
        localStorage.setItem("connectionState", JSON.stringify(state));
        toast.success("Successfully connected to mobile device");
      })
      .addCase(validateCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(disconnectConnection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(disconnectConnection.fulfilled, (state) => {
        state.loading = false;
        state.isConnected = false;
        state.connectionId = null;
        state.storeId = null;
        state.version = Date.now();
        localStorage.removeItem("connectionState");
        toast.success("Successfully disconnected from mobile device");
      })
      .addCase(disconnectConnection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      });
  },
});

export const {
  setConnectionState,
  clearConnectionError,
  handleConnectionStatus,
} = connectionSlice.actions;
export default connectionSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../utils/api";
import { setLoading } from "./loadingSlice"; // Import setLoading action
import { toast } from "react-toastify"; // Import the toast function

// Async thunk for login
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { dispatch, rejectWithValue }) => {
    try {
      // Dispatch setLoading to indicate request is in progress
      dispatch(setLoading(true));

      const response = await api.post("/api/users/auth/login", credentials);

      toast.success(response.data.message);

      // Store token securely in localStorage
      localStorage.setItem("authToken", response.data.token);

      // Dispatch setLoading to indicate request is complete
      dispatch(setLoading(false));

      return response.data; // Contains token and user info
    } catch (error) {
      // Dispatch setLoading to indicate request failure
      dispatch(setLoading(false));

      toast.error(error.response.data.error);
      return rejectWithValue(error.response?.data || "Login failed");
    }
  }
);

export const loginSuperAdmin = createAsyncThunk(
  "auth/loginSuperAdmin",
  async (credentials, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      const response = await api.post("/api/superadmin/login", credentials);

      toast.success(response.data.message);
      localStorage.setItem("authToken", response.data.token);
      localStorage.setItem("authUser", JSON.stringify(response.data.user));
      dispatch(setLoading(false));

      return response.data;
    } catch (error) {
      dispatch(setLoading(false));
      toast.error(error.response?.data?.error || "Super admin login failed");
      return rejectWithValue(
        error.response?.data || "Super admin login failed"
      );
    }
  }
);

const initialState = {
  token: localStorage.getItem("authToken") || null,
  user: JSON.parse(localStorage.getItem("authUser")) || null, // Load user from localStorage
  isAuthenticated: !!localStorage.getItem("authToken"),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem("authToken"); // Clear token
      localStorage.removeItem("authUser"); // Clear user
      localStorage.removeItem("stores");
      localStorage.removeItem("connectionState");
    },
    setUser: (state, action) => {
      state.user = action.payload;
      localStorage.setItem("authUser", JSON.stringify(action.payload));
    },
  },
  extraReducers: (builder) => {
    // other users
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true; // You can keep this as-is to manage loading on a per-slice basis
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.loading = false; // Set loading to false once login is successful
        localStorage.setItem("authUser", JSON.stringify(action.payload.user));
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    //SuperAdmin
    builder
      .addCase(loginSuperAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginSuperAdmin.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(loginSuperAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;

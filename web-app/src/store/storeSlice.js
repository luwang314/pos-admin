import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../utils/api"; // Import your API utility
import axios from "axios";
import { toast } from "react-toastify";
import { setLoading } from "./loadingSlice";

// Fetch Stores (Pagination)
export const fetchStores = createAsyncThunk(
  "stores/fetchStores",
  async (
    { page = 1, limit = 5, searchTerm = "" },
    { dispatch, rejectWithValue }
  ) => {
    try {
      // Only set global loading state for initial load or page changes, not for searches
      if (page === 1 && !searchTerm) {
        dispatch(setLoading(true));
      }

      const response = await api.get(
        `/api/store/getStores?page=${page}&limit=${limit}&search=${searchTerm}`
      );

      // Only reset global loading state if we set it
      if (page === 1 && !searchTerm) {
        dispatch(setLoading(false));
        // Store the fetched stores in localStorage
        localStorage.setItem("stores", JSON.stringify(response.data.stores));
      }

      return response.data;
    } catch (error) {
      // Only reset global loading state if we set it
      if (page === 1 && !searchTerm) {
        dispatch(setLoading(false));
      }

      return rejectWithValue(error.response?.data || "Failed to fetch stores");
    }
  }
);

// Fetch Store by ID
export const fetchStoreById = createAsyncThunk(
  "stores/fetchStoreById",
  async (storeId, { dispatch, rejectWithValue }) => {
    try {
      // Set global loading state to true
      dispatch(setLoading(true));

      console.log("Fetching store with ID:", storeId);
      const authToken = localStorage.getItem("authToken");

      if (!authToken) {
        console.error("No auth token found");
        return rejectWithValue("Authentication required");
      }

      console.log(
        "Making API request to:",
        `http://localhost:8082/api/store/getStore/${storeId}`
      );
      const response = await axios.get(
        `http://localhost:8082/api/store/getStore/${storeId}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      console.log("API response:", response.data);

      // Set global loading state to false
      dispatch(setLoading(false));

      return response.data;
    } catch (error) {
      // Set global loading state to false
      dispatch(setLoading(false));

      console.error("Error fetching store:", error);
      console.error("Error response:", error.response?.data);

      if (error.response?.status === 404) {
        return rejectWithValue("Store not found");
      } else if (error.response?.status === 401) {
        return rejectWithValue("Authentication failed");
      } else {
        return rejectWithValue(
          error.response?.data?.error || "Failed to fetch store details"
        );
      }
    }
  }
);

// Add Store
export const addStore = createAsyncThunk(
  "stores/addStore",
  async (storeData, { dispatch, rejectWithValue }) => {
    try {
      // Set loading state to true
      dispatch(setLoading(true));

      const formData = new FormData();
      formData.append("storeName", storeData.storeName);
      formData.append("storeType", storeData.storeType);
      formData.append("licenseNumber", storeData.licenseNumber);
      formData.append("storeContactNumber", storeData.storeContactNumber);
      formData.append("storeEmail", storeData.storeEmail);
      formData.append("websiteUrl", storeData.websiteUrl);
      formData.append("subscriptionID", "1");
      if (storeData.licenseImage)
        formData.append("licenseImage", storeData.licenseImage);
      if (storeData.logo) formData.append("logo", storeData.logo);
      const authToken = localStorage.getItem("authToken");

      const response = await axios.post(
        "http://localhost:8082/api/store/add",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      // Set loading state to false
      dispatch(setLoading(false));

      return response.data;
    } catch (error) {
      // Set loading state to false
      dispatch(setLoading(false));

      // Show error toast
      toast.error(
        error.response?.data?.error || "Failed to add store. Please try again."
      );

      return rejectWithValue(error.response?.data || "Failed to add store");
    }
  }
);

// New thunk to fetch salesperson's store
export const fetchSalespersonStore = createAsyncThunk(
  "stores/fetchSalespersonStore",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      const authToken = localStorage.getItem("authToken");

      if (!authToken) {
        return rejectWithValue("Authentication required");
      }

      const response = await axios.get(
        "http://localhost:8082/api/store/getSalespersonStore",
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      console.log("Salesperson store response:", response.data);
      return response.data.store;
    } catch (error) {
      console.error("Error fetching salesperson's store:", error);
      console.error("Error response:", error.response?.data);

      if (error.response?.status === 404) {
        return rejectWithValue("Store not found for this salesperson");
      } else if (error.response?.status === 401) {
        return rejectWithValue("Authentication failed");
      } else {
        return rejectWithValue(
          error.response?.data?.error || "Failed to fetch store"
        );
      }
    } finally {
      dispatch(setLoading(false));
    }
  }
);

export const fetchStoreStatus = createAsyncThunk(
  "stores/fetchStoreStatus",
  async (storeId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/store/${storeId}/status`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch store status"
      );
    }
  }
);

const initialState = {
  stores: JSON.parse(localStorage.getItem("stores")) || [],
  selectedStore: null,
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalStores: 0,
  addStoreSuccess: false,
  currentStore: null,
  onboardingUrl: null,
};

const storeSlice = createSlice({
  name: "stores",
  initialState,
  reducers: {
    resetAddStoreSuccess: (state) => {
      state.addStoreSuccess = false;
      state.onboardingUrl = null;
    },
    clearSelectedStore: (state) => {
      state.selectedStore = null;
    },
    clearStores: (state) => {
      state.stores = [];
      state.currentStore = null;
      state.error = null;
      localStorage.removeItem("stores");
    },
    setOnboardingUrl: (state, action) => {
      state.onboardingUrl = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Stores
      .addCase(fetchStores.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStores.fulfilled, (state, action) => {
        state.loading = false;
        state.stores = action.payload.stores;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
        state.totalStores = action.payload.totalStores;
      })
      .addCase(fetchStores.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Store by ID
      .addCase(fetchStoreById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStoreById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedStore = action.payload.store;
        // Set onboardingUrl if it exists in the response
        if (action.payload.onboardingUrl) {
          state.onboardingUrl = action.payload.onboardingUrl;
          // Also update the store's onboardingUrl
          state.selectedStore.onboardingUrl = action.payload.onboardingUrl;
        }
      })
      .addCase(fetchStoreById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Store
      .addCase(addStore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addStore.fulfilled, (state, action) => {
        state.loading = false;
        state.addStoreSuccess = true;
        state.onboardingUrl = action.payload.onboardingUrl;
        state.stores.push(action.payload.store);
      })
      .addCase(addStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchSalespersonStore.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSalespersonStore.fulfilled, (state, action) => {
        state.loading = false;
        state.currentStore = action.payload;
      })
      .addCase(fetchSalespersonStore.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchStoreStatus.fulfilled, (state, action) => {
        const store = state.stores.find(
          (s) => s.storeID === action.payload.storeID
        );
        if (store) {
          store.stripeOnboardingStatus = action.payload.stripeOnboardingStatus;
          store.bankAccountLinked = action.payload.bankAccountLinked;
          store.stripeAccountStatus = action.payload.stripeAccountStatus;
        }
        // Also update selectedStore if it's the same store
        if (
          state.selectedStore &&
          state.selectedStore.storeID === action.payload.storeID
        ) {
          state.selectedStore.stripeOnboardingStatus =
            action.payload.stripeOnboardingStatus;
          state.selectedStore.bankAccountLinked =
            action.payload.bankAccountLinked;
          state.selectedStore.stripeAccountStatus =
            action.payload.stripeAccountStatus;
        }
      });
  },
});

export const {
  resetAddStoreSuccess,
  clearSelectedStore,
  clearStores,
  setOnboardingUrl,
} = storeSlice.actions;
export default storeSlice.reducer;

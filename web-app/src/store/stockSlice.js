import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../utils/api";
import { setLoading } from "./loadingSlice";
import axios from "axios";

// Async thunk for fetching stocks
export const fetchStocks = createAsyncThunk(
  "stocks/fetchStocks",
  async ({ storeID, page = 1, limit = 4 }, { dispatch, rejectWithValue }) => {
    if (!storeID) {
      return rejectWithValue("Store ID is required");
    }
    try {
      dispatch(setLoading(true));
      const response = await api.get(
        `/api/stocks/get?storeID=${storeID}&page=${page}&limit=${limit}`
      );
      return response.data.data;
    } catch (error) {
      console.error("Error fetching stocks:", error);
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch stocks"
      );
    } finally {
      dispatch(setLoading(false));
    }
  }
);

// Add new stock
export const addStock = createAsyncThunk(
  "stocks/addStock",
  async ({ storeID, stockData }, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      console.log("Making API call to:", `/api/stocks/add/${storeID}`);
      console.log("With data:", stockData);

      const response = await api.post(`/api/stocks/add/${storeID}`, {
        productsTotal: Number(stockData.productsTotal),
        importTax: Number(stockData.importTax),
        transportationCost: Number(stockData.transportationCost),
        miscelleneousExpense: Number(stockData.miscelleneousExpense),
      });
      console.log("API Response:", response.data);

      return response.data.data;
    } catch (error) {
      console.error("API Error:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      return rejectWithValue(
        error.response?.data?.message || error.message || "Failed to add stock"
      );
    } finally {
      dispatch(setLoading(false));
    }
  }
);

const initialState = {
  stocks: [],
  loading: false,
  error: null,
};

const stockSlice = createSlice({
  name: "stocks",
  initialState,
  reducers: {
    clearStocks: (state) => {
      state.stocks = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Stocks
      .addCase(fetchStocks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStocks.fulfilled, (state, action) => {
        state.loading = false;
        state.stocks = action.payload.stocks || [];
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
        state.totalStocks = action.payload.totalStocks;
      })
      .addCase(fetchStocks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Stock
      .addCase(addStock.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addStock.fulfilled, (state, action) => {
        state.loading = false;
        state.stocks.push(action.payload);
      })
      .addCase(addStock.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearStocks } = stockSlice.actions;
export default stockSlice.reducer;

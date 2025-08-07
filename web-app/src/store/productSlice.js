import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../utils/api";
import { setLoading } from "./loadingSlice";

// Async thunk for fetching products
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (
    { storeID, page = 1, limit = 10, search = "" },
    { dispatch, rejectWithValue }
  ) => {
    try {
      dispatch(setLoading(true));
      const response = await api.get(
        `/api/products?storeID=${storeID}&page=${page}&limit=${limit}&search=${search}`
      );
      return response.data.data;
    } catch (error) {
      console.error("Error fetching products:", error);
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch products"
      );
    } finally {
      dispatch(setLoading(false));
    }
  }
);

// Async thunk for creating product
export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (formData, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));

      // Get the customAttributes from the FormData
      const customAttributes = formData.get("customAttributes");
      const parsedAttributes = customAttributes
        ? JSON.parse(customAttributes)
        : [];

      // Log the form data being sent
      console.log("Sending form data:", {
        productName: formData.get("productName"),
        category: formData.get("category"),
        quantity: formData.get("quantity"),
        buyingPrice: formData.get("buyingPrice"),
        sellingPrice: formData.get("sellingPrice"),
        description: formData.get("description"),
        measurement: formData.get("measurement"),
        storeID: formData.get("storeID"),
        stockID: formData.get("stockID"),
        productImage: formData.get("productImage")?.name,
        customAttributes: parsedAttributes,
      });

      const response = await api.post("/api/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data;
    } catch (error) {
      console.error("Error creating product:", error);
      return rejectWithValue(
        error.response?.data?.error || "Failed to create product"
      );
    } finally {
      dispatch(setLoading(false));
    }
  }
);

// Async thunk for fetching product by ID
export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (productID, { dispatch, rejectWithValue }) => {
    try {
      dispatch(setLoading(true));
      const response = await api.get(`/api/products/${productID}`);
      return response.data.data;
    } catch (error) {
      console.error("Error fetching product:", error);
      return rejectWithValue(
        error.response?.data?.error || "Failed to fetch product"
      );
    } finally {
      dispatch(setLoading(false));
    }
  }
);

const initialState = {
  products: [],
  currentProduct: null,
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  totalProducts: 0,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    clearProducts: (state) => {
      state.products = [];
      state.error = null;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products || [];
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
        state.totalProducts = action.payload.totalProducts;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.products.push(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Product By ID
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProducts, clearCurrentProduct } = productSlice.actions;
export default productSlice.reducer;

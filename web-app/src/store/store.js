import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authslice";
import storeReducer from "./storeSlice";
import productReducer from "./productSlice";
import stockReducer from "./stockSlice";
import loadingReducer from "./loadingSlice";
import connectionReducer from "./connectionSlice";

// Configure the Redux store
const store = configureStore({
  reducer: {
    auth: authReducer,
    store: storeReducer,
    product: productReducer,
    stock: stockReducer,
    loading: loadingReducer,
    connection: connectionReducer,
  },
});

export default store;

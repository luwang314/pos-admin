import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchStocks, addStock } from "../../../store/stockSlice";
import { fetchSalespersonStore } from "../../../store/storeSlice";
import { toast } from "react-toastify";
import { FiPlus } from "react-icons/fi";
import { FaSpinner } from "react-icons/fa";
import AddStockModal from "../components/AddStockModal";
import StockList from "../components/StockList";

// Memoized error component
const ErrorMessage = ({ message }) => (
  <div className="text-red-500 text-center">{message}</div>
);

// Memoized loading component
const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-32">
    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
  </div>
);

// Memoized empty state component
const EmptyState = () => (
  <div className="flex flex-col items-center justify-center text-center h-[85px]">
    <h2 className="text-lg font-medium">No stocks added yet 😔</h2>
    <p className="text-gray-500 mt-1 text-sm">
      To add a stock, click the button above.
    </p>
  </div>
);

const ManageStocks = () => {
  const dispatch = useDispatch();
  const {
    stocks = [],
    loading: stocksLoading,
    error: stocksError,
    currentPage: reduxCurrentPage,
    totalPages: reduxTotalPages,
  } = useSelector(
    (state) =>
      state.stock || {
        stocks: [],
        loading: false,
        error: null,
        currentPage: 1,
        totalPages: 1,
      }
  );

  const { currentStore, loading: storeLoading } = useSelector(
    (state) => state.store || { currentStore: null, loading: false }
  );
  const storeID = currentStore?.storeID;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(4);

  useEffect(() => {
    dispatch(fetchSalespersonStore());
  }, [dispatch]);

  useEffect(() => {
    if (storeID) {
      dispatch(
        fetchStocks({ storeID, page: currentPage, limit: itemsPerPage })
      );
    }
  }, [dispatch, storeID, currentPage, itemsPerPage]);

  const handleAddStock = async (stockData) => {
    try {
      if (!currentStore) {
        throw new Error("Store is not available");
      }

      const result = await dispatch(
        addStock({
          storeID: currentStore.storeID,
          stockData: {
            productsTotal: Number(stockData.productsTotal),
            importTax: Number(stockData.importTax),
            transportationCost: Number(stockData.transportationCost),
            miscelleneousExpense: Number(stockData.miscelleneousExpense),
          },
        })
      ).unwrap();

      toast.success("Stock added successfully");
      setIsAddModalOpen(false);
    } catch (error) {
      toast.error(error.message || "Failed to add stock");
    }
  };

  if (storeLoading || stocksLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <FaSpinner className="animate-spin text-4xl text-blue-500" />
      </div>
    );
  }

  if (!storeID) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            No Store Associated
          </h2>
          <p className="text-gray-500">
            Please contact your administrator to associate you with a store.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4">
      {/* Header Section */}
      <div className="flex-none flex justify-end mb-4">
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition duration-300 cursor-pointer flex items-center space-x-2"
        >
          <FiPlus />
          <span>Add New Stock</span>
        </button>
      </div>

      {/* Stocks Table */}
      <StockList
        stocks={stocks}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={reduxTotalPages || 1}
      />

      {/* Add Stock Modal */}
      <AddStockModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddStock}
      />
    </div>
  );
};

export default ManageStocks;

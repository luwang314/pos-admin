import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

const StockList = ({ stocks, currentPage, setCurrentPage, totalPages }) => {
  const [filter, setFilter] = useState("all");

  const getFilteredStocks = () => {
    if (!Array.isArray(stocks)) return [];

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return stocks.filter((stock) => {
      const stockDate = new Date(stock.createdAt);
      const stockMonth = stockDate.getMonth();
      const stockYear = stockDate.getFullYear();
      const stockTotal = Number(stock.totalCost);

      switch (filter) {
        case "thisMonth":
          return stockMonth === currentMonth && stockYear === currentYear;
        case "lastMonth":
          const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
          const lastMonthYear =
            currentMonth === 0 ? currentYear - 1 : currentYear;
          return stockMonth === lastMonth && stockYear === lastMonthYear;
        case "thisYear":
          return stockYear === currentYear;
        case "highValue":
          return stockTotal > 100000;
        case "lowValue":
          return stockTotal <= 100000;
        default:
          return true;
      }
    });
  };

  const filteredStocks = getFilteredStocks();

  // Debug logs
  console.log("Total stocks:", stocks?.length);
  console.log("Filtered stocks:", filteredStocks.length);
  console.log("Current page:", currentPage);
  console.log("Total pages:", totalPages);

  return (
    <div className="bg-white rounded-xl shadow-lg h-[calc(100vh-12rem)] flex flex-col">
      {/* Filter Section */}
      <div className="p-6 border-b border-gray-100 flex-none">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 appearance-none"
            >
              <option value="all">All Stocks</option>
              <option value="thisMonth">This Month</option>
              <option value="lastMonth">Last Month</option>
              <option value="thisYear">This Year</option>
              <option value="highValue">High Value (Nu. 100,000+)</option>
              <option value="lowValue">Low Value (Below Nu. 100,000)</option>
            </select>
            <FiChevronDown className="absolute left-3 top-3.5 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-auto">
          <table className="w-full">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Products Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Import Tax
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Transportation
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Misc. Expenses
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Total Cost
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredStocks.map((stock) => (
                <tr
                  key={stock.stockID}
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {new Date(stock.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      Nu. {Number(stock.productsTotal).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      Nu. {Number(stock.importTax).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      Nu. {Number(stock.transportationCost).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      Nu. {Number(stock.miscelleneousExpense).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-green-600">
                      Nu. {Number(stock.totalCost).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-100 flex-none">
        <div className="flex flex-col items-center space-y-2">
          <div className="text-sm font-medium text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200"
            >
              Previous
            </button>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors duration-200"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockList;

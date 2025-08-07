import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

const StoreAnalytics = () => {
  const { storeId } = useParams();
  const { stores } = useSelector((state) => state.store);
  const store = stores?.find((s) => s.storeID === parseInt(storeId));

  if (!store) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">Store not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">
          Analytics - {store.storeName}
        </h1>
      </div>

      {/* Analytics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Sales */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm font-medium">Total Sales</h3>
          <p className="text-2xl font-bold text-gray-800 mt-2">$0.00</p>
          <p className="text-green-500 text-sm mt-1">+0% from last month</p>
        </div>

        {/* Average Order Value */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm font-medium">
            Average Order Value
          </h3>
          <p className="text-2xl font-bold text-gray-800 mt-2">$0.00</p>
          <p className="text-green-500 text-sm mt-1">+0% from last month</p>
        </div>

        {/* Total Orders */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm font-medium">Total Orders</h3>
          <p className="text-2xl font-bold text-gray-800 mt-2">0</p>
          <p className="text-green-500 text-sm mt-1">+0% from last month</p>
        </div>

        {/* Customer Growth */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-500 text-sm font-medium">Customer Growth</h3>
          <p className="text-2xl font-bold text-gray-800 mt-2">0</p>
          <p className="text-green-500 text-sm mt-1">+0% from last month</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-800 font-medium mb-4">Sales Trend</h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Sales trend chart will be displayed here
          </div>
        </div>

        {/* Top Products Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-800 font-medium mb-4">Top Products</h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Top products chart will be displayed here
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-gray-800 font-medium mb-4">Recent Activity</h3>
        <div className="text-gray-500 text-center py-8">
          No recent activity to show
        </div>
      </div>
    </div>
  );
};

export default StoreAnalytics;

import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

const StoreDashboard = () => {
  const { storeId } = useParams();
  const { stores } = useSelector((state) => state.store);
  const store = stores?.find((s) => s.storeID === parseInt(storeId));

  if (!store) {
    return <div>Store not found</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Store Dashboard - {store.storeName}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Store Information Card */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Store Information</h2>
          <div className="space-y-3">
            <div>
              <label className="text-gray-600">Store Name</label>
              <p className="font-medium">{store.storeName}</p>
            </div>
            <div>
              <label className="text-gray-600">Store Type</label>
              <p className="font-medium">{store.storeType}</p>
            </div>
            <div>
              <label className="text-gray-600">Contact</label>
              <p className="font-medium">{store.storeContactNumber}</p>
            </div>
            <div>
              <label className="text-gray-600">Email</label>
              <p className="font-medium">{store.storeEmail}</p>
            </div>
          </div>
        </div>

        {/* Quick Stats Card */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Quick Stats</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Products</span>
              <span className="font-medium">0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Staff</span>
              <span className="font-medium">0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Sales</span>
              <span className="font-medium">$0.00</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
          <div className="text-gray-500">No recent activity to show</div>
        </div>
      </div>
    </div>
  );
};

export default StoreDashboard;

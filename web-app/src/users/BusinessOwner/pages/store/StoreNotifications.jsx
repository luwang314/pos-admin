import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

const StoreNotifications = () => {
  const { storeId } = useParams();
  const { stores } = useSelector((state) => state.stores);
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
          Notifications - {store.storeName}
        </h1>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="text-center text-gray-500 py-8">
            No notifications to show
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreNotifications;

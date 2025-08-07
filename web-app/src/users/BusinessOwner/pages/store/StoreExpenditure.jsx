import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

const StoreExpenditure = () => {
  const { storeId } = useParams();
  const { stores } = useSelector((state) => state.store);
  const store = stores?.find((s) => s.storeID === parseInt(storeId));

  if (!store) {
    return <div>Store not found</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Store Expenditure - {store.storeName}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expenditure Summary Card */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Expenditure Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Expenditure</span>
              <span className="font-medium">$0.00</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">This Month</span>
              <span className="font-medium">$0.00</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Last Month</span>
              <span className="font-medium">$0.00</span>
            </div>
          </div>
        </div>

        {/* Recent Expenditures Card */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Recent Expenditures</h2>
          <div className="text-gray-500">No recent expenditures to show</div>
        </div>
      </div>
    </div>
  );
};

export default StoreExpenditure;

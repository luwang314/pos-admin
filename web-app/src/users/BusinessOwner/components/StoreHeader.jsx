import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Colors from "../../../constants/Colors";
import { FiBell } from "react-icons/fi";

const StoreHeader = () => {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const { stores } = useSelector((state) => state.store);
  const { user } = useSelector((state) => state.auth);
  const store = stores?.find((s) => s.storeID === parseInt(storeId));

  const getInitials = (name) => {
    if (!name) return "S";
    const words = name.split(" ");
    if (words.length === 1) return words[0][0].toUpperCase();
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  };

  // Get user's first name
  const firstName = user?.fullName?.split(" ")[0] || "User";

  const handleNotificationClick = () => {
    navigate(`/businessOwner/store/${storeId}/notifications`);
  };

  return (
    <div className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-6">
            <div className="relative">
              {store?.logo ? (
                <>
                  <img
                    src={store.logo}
                    alt=""
                    className="h-16 w-16 rounded-full object-cover shadow-md hover:shadow-lg transition-shadow duration-300"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextElementSibling.style.display = "flex";
                    }}
                  />
                  <div
                    className="h-16 w-16 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-300 hidden"
                    style={{ backgroundColor: Colors.primary500 }}
                  >
                    <span className="text-white text-2xl font-bold">
                      {getInitials(store?.storeName)}
                    </span>
                  </div>
                </>
              ) : (
                <div
                  className="h-16 w-16 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-300"
                  style={{ backgroundColor: Colors.primary500 }}
                >
                  <span className="text-white text-2xl font-bold">
                    {getInitials(store?.storeName)}
                  </span>
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {store?.storeName || "Store"}
              </h1>
              <p className="text-sm text-gray-500 mt-1">Store ID: {storeId}</p>
            </div>
          </div>

          {/* Right side of header */}
          <div className="flex items-center space-x-6">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={handleNotificationClick}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <FiBell size={20} className="text-gray-600" />
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                  0
                </span>
              </button>
            </div>

            {/* User Greeting */}
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-600 font-semibold">
                  {getInitials(firstName)}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Hi, {user?.fullName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreHeader;

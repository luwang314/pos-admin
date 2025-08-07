import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiBell, FiShoppingCart, FiUser } from "react-icons/fi";
import { useSelector, useDispatch } from "react-redux";
import Colors from "../../../constants/Colors";
import { fetchSalespersonStore } from "../../../store/storeSlice";

const Header = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentStore } = useSelector((state) => state.store);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && !currentStore) {
      dispatch(fetchSalespersonStore());
    }
  }, [dispatch, user, currentStore]);

  // Function to check if the link is active
  const isActive = (path) => location.pathname === path;

  const getInitials = (name) => {
    if (!name) return "S";
    const words = name.split(" ");
    if (words.length === 1) return words[0][0].toUpperCase();
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
  };

  // Get user's first name
  const firstName = user?.fullName?.split(" ")[0] || "User";

  // Navigation items
  const navItems = [
    {
      path: "/salesperson/cart",
      iconComponent: FiShoppingCart,
    },
    {
      path: "/salesperson/notification",
      iconComponent: FiBell,
      showBadge: true,
      badgeCount: 2,
    },
    {
      path: "/salesperson/profile",
      iconComponent: FiUser,
      showUserName: true,
    },
  ];

  return (
    <div className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6">
        <div className="flex flex-col sm:flex-row justify-between items-center py-3 sm:py-4 space-y-3 sm:space-y-0">
          {/* Left side - Store Info */}
          <div className="flex items-center space-x-3 sm:space-x-6">
            <div className="relative">
              {currentStore?.logo ? (
                <>
                  <img
                    src={currentStore.logo}
                    alt=""
                    className="h-12 w-12 sm:h-16 sm:w-16 rounded-full object-cover shadow-md hover:shadow-lg transition-shadow duration-300"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextElementSibling.style.display = "flex";
                    }}
                  />
                  <div
                    className="h-12 w-12 sm:h-16 sm:w-16 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-300 hidden"
                    style={{ backgroundColor: Colors.primary500 }}
                  >
                    <span className="text-white text-xl sm:text-2xl font-bold">
                      {getInitials(currentStore?.storeName)}
                    </span>
                  </div>
                </>
              ) : (
                <div
                  className="h-12 w-12 sm:h-16 sm:w-16 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow duration-300"
                  style={{ backgroundColor: Colors.primary500 }}
                >
                  <span className="text-white text-xl sm:text-2xl font-bold">
                    {getInitials(currentStore?.storeName)}
                  </span>
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 h-3 w-3 sm:h-4 sm:w-4 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                {currentStore?.storeName || "Store"}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Store ID: {currentStore?.storeID}
              </p>
            </div>
          </div>

          {/* Right side - Navigation Icons and User Info */}
          <div className="flex items-center space-x-3 sm:space-x-6">
            {navItems.map(
              ({
                path,
                iconComponent: Icon,
                showBadge,
                badgeCount,
                showUserName,
              }) => (
                <Link
                  to={path}
                  key={path}
                  className="relative group flex items-center space-x-2 sm:space-x-3"
                >
                  {showUserName && (
                    <div className="flex items-center space-x-2 sm:space-x-3">
                      <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-600 font-semibold text-xs sm:text-sm">
                          {getInitials(user?.fullName)}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-gray-700">
                          Hi, {firstName}
                        </p>
                      </div>
                    </div>
                  )}
                  {!showUserName && (
                    <div
                      className={`p-1.5 sm:p-2 rounded-full transition-all ${
                        isActive(path) ? "bg-gray-200" : "hover:bg-gray-100"
                      }`}
                    >
                      {Icon && (
                        <Icon className="text-gray-700 w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                      {showBadge && (
                        <span className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-red-500 text-white text-[10px] sm:text-xs flex items-center justify-center rounded-full">
                          {badgeCount}
                        </span>
                      )}
                    </div>
                  )}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;

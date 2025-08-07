import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FiBell, FiUser } from "react-icons/fi";

const Header = ({ notificationCount = 3, userName = "UserFirstName" }) => {
  const location = useLocation(); // Get current URL

  // Function to check if the link is active
  const isActive = (path) => location.pathname === path;

  // Navigation items
  const navItems = [
    {
      path: "/businessOwner/notification",
      iconComponent: FiBell, // Renamed from Icon to iconComponent
      showBadge: notificationCount > 0,
      badgeCount: notificationCount,
    },
    {
      path: "/businessOwner/profile",
      iconComponent: FiUser,
      showUserName: true,
    },
  ];

  return (
    <div className="h-[72px] bg-white shadow-md flex items-center justify-end px-4 sm:px-3 md:px-6 lg:px-8 w-full">
      {/* Right side - Navigation Icons */}
      <div className="flex items-center gap-4 sm:gap-3 md:gap-6 lg:gap-10">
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
              className="relative group flex items-center gap-2 sm:gap-1 md:gap-3"
            >
              {showUserName && (
                <span className="font-medium text-gray-700 text-sm hidden md:inline">
                  {userName}
                </span>
              )}
              <div
                className={`p-2 rounded-full transition-all ${
                  isActive(path) ? "bg-gray-200" : "hover:bg-gray-100"
                }`}
              >
                {Icon && (
                  <Icon className="text-gray-700 w-5 h-5 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />
                )}
              </div>
              {showBadge && (
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-3 sm:h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                  {badgeCount}
                </span>
              )}
            </Link>
          )
        )}
      </div>
    </div>
  );
};

export default Header;

import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../../store/authslice";
import { setLoading } from "../../../store/loadingSlice";
import {
  FiHome,
  FiCreditCard,
  FiBriefcase,
  FiBarChart2,
  FiShield,
  FiMessageSquare,
  FiLogOut,
} from "react-icons/fi";
import Colors from "../../../constants/Colors";
import logo from "../../../assets/logo.png";

const menuItems = [
  { name: "Dashboard", path: "dashboard", icon: FiHome },
  { name: "Subscription", path: "subscription", icon: FiCreditCard },
  {
    name: "Registered Business",
    path: "registeredBusiness",
    icon: FiBriefcase,
  },
  { name: "System Performance", path: "systemPerformance", icon: FiBarChart2 },
  { name: "Policies", path: "policies", icon: FiShield },
  { name: "Feedback", path: "feedback", icon: FiMessageSquare },
  { name: "Terms and Agreement", path: "agreement", icon: FiMessageSquare },
];

const SideBar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const checkScreenSize = () => {
    if (window.innerWidth < 768) {
      setIsSmallScreen(true);
    } else {
      setIsSmallScreen(false);
    }
  };

  useEffect(() => {
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      dispatch(setLoading(true));

      // Simulate a small delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 500));

      dispatch(logout());
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      dispatch(setLoading(false));
      setIsLoggingOut(false);
    }
  };

  return (
    <div
      className={`h-screen p-3 flex flex-col justify-between transition-all duration-300 items-center ${
        isSmallScreen || isCollapsed ? "w-[80px]" : "w-[264px]"
      } font-montserrat`}
      style={{ backgroundColor: Colors.primary500, color: "white" }}
    >
      <div className="w-full">
        {/* Sidebar Header (Clickable Logo) */}
        <div
          className={`flex flex-col items-center w-full cursor-pointer ${
            isSmallScreen || isCollapsed ? "my-4" : "mb-3"
          }`}
          onClick={() => !isSmallScreen && setIsCollapsed(!isCollapsed)}
        >
          <img
            src={logo}
            alt="Logo"
            className="w-24 transition-all duration-300 mx-auto"
          />
        </div>

        {/* Divider Line */}
        <hr
          className="w-full mb-4"
          style={{ borderColor: Colors.primary700, borderWidth: "1px" }}
        />

        {/* Menu Items */}
        <ul className="space-y-3 w-full">
          {menuItems.map((item) => {
            const isActive = location.pathname.includes(
              `/superadmin/${item.path}`
            );

            return (
              <li key={item.name} className="relative group">
                <Link
                  to={`/superadmin/${item.path}`}
                  className={`flex items-center gap-4 p-2 rounded transition-all border ${
                    isActive
                      ? "border-white bg-gray-700"
                      : "border-transparent hover:border-gray-800 hover:bg-gray-700"
                  } ${
                    isCollapsed || isSmallScreen ? "justify-center" : "w-full"
                  } font-montserrat`}
                >
                  <item.icon size={20} />
                  {!isCollapsed && !isSmallScreen && <span>{item.name}</span>}
                </Link>

                {/* Tooltip (Only show when collapsed) */}
                {(isCollapsed || isSmallScreen) && (
                  <span className="absolute left-14 top-1/2 -translate-y-1/2 bg-gray-800 text-white text-sm px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.name}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Logout Button */}
      <div className="w-full mb-4">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={`flex items-center gap-4 p-2 rounded transition-all border ${
            isCollapsed || isSmallScreen ? "justify-center" : "w-full"
          } hover:bg-red-600 border-transparent text-white font-montserrat ${
            isLoggingOut ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <FiLogOut size={20} className={isLoggingOut ? "animate-spin" : ""} />
          {!isCollapsed && !isSmallScreen && (
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default SideBar;

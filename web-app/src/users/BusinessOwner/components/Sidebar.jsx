import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  FiHome,
  FiBriefcase,
  FiLogOut,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import { AiOutlineUsergroupAdd } from "react-icons/ai";
import { MdFeedback, MdOutlineBusiness } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../../store/authslice";
import { setLoading } from "../../../store/loadingSlice";
import { fetchStores } from "../../../store/storeSlice";
import Colors from "../../../constants/Colors";
import logo from "../../../assets/logo.png";

const mainMenuItems = [
  { name: "Dashboard", path: "dashboard", icon: FiHome },
  { name: "Expenditure", path: "expenditure", icon: RiMoneyDollarCircleLine },
  { name: "Manage Stores", path: "manageBusiness", icon: MdOutlineBusiness },
  { name: "My Stores", path: "business", icon: FiBriefcase },
];

const storeMenuItems = [
  { name: "Dashboard", path: "dashboard", icon: FiHome },
  { name: "Expenditure", path: "expenditure", icon: RiMoneyDollarCircleLine },
  {
    name: "Manage Salesperson",
    path: "manageSalesperson",
    icon: AiOutlineUsergroupAdd,
  },
  { name: "Feedback", path: "feedback", icon: MdFeedback },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { stores } = useSelector((state) => state.store);
  const { storeId } = useParams();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSmallScreen, setIsSmallScreen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isStoresOpen, setIsStoresOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isStoreRoute = location.pathname.includes("/businessOwner/store/");
  const menuItems = isStoreRoute ? storeMenuItems : mainMenuItems;

  // Filter authorized stores
  const authorizedStores = stores?.filter((store) => store.isAuthorized) || [];

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsStoresOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch stores when component mounts
  useEffect(() => {
    console.log("Fetching stores...");
    dispatch(fetchStores({ page: 1, limit: 10 }))
      .unwrap()
      .then((result) => {
        console.log("Stores fetched successfully:", result);
      })
      .catch((error) => {
        console.error("Error fetching stores:", error);
      });
  }, [dispatch]);

  // Log stores when they change
  useEffect(() => {
    console.log("Current stores in Redux:", stores);
    console.log("Authorized stores:", authorizedStores);
  }, [stores]);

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

  const handleStoreClick = (storeId) => {
    navigate(`/businessOwner/store/${storeId}/dashboard`);
    setIsStoresOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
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
              const isActive = isStoreRoute
                ? location.pathname.includes(
                    `/businessOwner/store/${storeId}/${item.path}`
                  )
                : location.pathname.includes(`/businessOwner/${item.path}`);
              const isStoresItem = item.name === "My Stores" && !isStoreRoute;

              return (
                <li key={item.name} className="relative group">
                  {isStoresItem ? (
                    <div className="w-full" ref={dropdownRef}>
                      <button
                        onClick={() => {
                          console.log(
                            "My Stores clicked, current stores:",
                            authorizedStores
                          );
                          setIsStoresOpen(!isStoresOpen);
                        }}
                        className={`flex items-center gap-4 p-2 rounded transition-all border cursor-pointer ${
                          isActive
                            ? "border-white bg-gray-700"
                            : "border-transparent hover:border-gray-800 hover:bg-gray-700"
                        } ${
                          isCollapsed || isSmallScreen
                            ? "justify-center"
                            : "w-full"
                        } font-montserrat`}
                      >
                        <item.icon size={20} />
                        {!isCollapsed && !isSmallScreen && (
                          <>
                            <span>{item.name}</span>
                            {isStoresOpen ? <FiChevronUp /> : <FiChevronDown />}
                          </>
                        )}
                      </button>

                      {/* Stores Dropdown */}
                      {isStoresOpen && !isCollapsed && !isSmallScreen && (
                        <div className="mt-2 ml-8 bg-gray-700 rounded-lg overflow-hidden">
                          {authorizedStores.length > 0 ? (
                            authorizedStores.map((store, index) => (
                              <button
                                key={`store-${store.storeID || index}-${
                                  store.storeName
                                }`}
                                onClick={() => handleStoreClick(store.storeID)}
                                className="w-full p-2 text-left hover:bg-gray-600 transition-colors cursor-pointer"
                              >
                                {store.storeName}
                              </button>
                            ))
                          ) : (
                            <div className="p-2 text-center text-gray-400">
                              No authorized stores
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      to={
                        isStoreRoute
                          ? `/businessOwner/store/${storeId}/${item.path}`
                          : `/businessOwner/${item.path}`
                      }
                      className={`flex items-center gap-4 p-2 rounded transition-all border cursor-pointer ${
                        isActive
                          ? "border-white bg-gray-700"
                          : "border-transparent hover:border-gray-800 hover:bg-gray-700"
                      } ${
                        isCollapsed || isSmallScreen
                          ? "justify-center"
                          : "w-full"
                      } font-montserrat`}
                    >
                      <item.icon size={20} />
                      {!isCollapsed && !isSmallScreen && (
                        <span>{item.name}</span>
                      )}
                    </Link>
                  )}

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
            <FiLogOut
              size={20}
              className={isLoggingOut ? "animate-spin" : ""}
            />
            {!isCollapsed && !isSmallScreen && (
              <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

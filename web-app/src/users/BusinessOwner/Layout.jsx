import { Outlet, useLocation } from "react-router-dom";
import SideBar from "./components/Sidebar";
import HomePageHeader from "./components/HomePageHeader";
import HomePageFooter from "./components/HomePageFooter";
import { useSelector } from "react-redux";

const BusinessOwnerLayout = () => {
  const location = useLocation();
  const { stores } = useSelector((state) => state.store);

  // List of paths that should show the sidebar layout
  const sidebarPaths = [
    "/businessOwner/dashboard",
    "/businessOwner/expenditure",
    "/businessOwner/manageBusiness",
  ];

  const hasAuthorizedStore = stores?.some((store) => store.isAuthorized);
  const isStoreRoute = location.pathname.includes("/businessOwner/store/");
  const isStoreDetailsRoute = location.pathname.includes(
    "/businessOwner/business/"
  );
  const shouldShowSidebar =
    (sidebarPaths.some((path) => location.pathname.includes(path)) &&
      hasAuthorizedStore) ||
    isStoreRoute;

  // If it's a store route or sidebar should be shown, render without header/footer
  if (shouldShowSidebar || isStoreRoute) {
    return (
      <div className="flex h-screen overflow-hidden">
        {/* Only show the main sidebar if not in store route */}
        {!isStoreRoute && <SideBar />}

        {/* Main content area */}
        <div className="flex-1 flex flex-col">
          {/* Scrollable content area */}
          <div className="flex-1 overflow-auto">
            <Outlet />
          </div>
        </div>
      </div>
    );
  }
  // For homepage, store details, and other routes, show header and footer
  return (
    <div className="flex flex-col min-h-screen">
      <HomePageHeader />
      <div className="flex-1 p-6">
        <Outlet />
      </div>
      <HomePageFooter />
    </div>
  );
};

export default BusinessOwnerLayout;

import { Outlet } from "react-router-dom";
import Header from "./components/Header";
import SideBar from "./components/SideBar";

const SuperAdminLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar (fixed) */}
      <SideBar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        {/* Header (fixed) */}
        <Header />

        {/* Scrollable content area */}
        <div className="flex-1 overflow-auto p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default SuperAdminLayout;

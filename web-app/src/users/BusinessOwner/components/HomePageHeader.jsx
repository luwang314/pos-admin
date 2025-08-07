import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import logo from "../../../assets/logo.png";

const HomePageHeader = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { stores } = useSelector((state) => state.store);

  // Check if any store is authorized
  const hasAuthorizedStore = stores?.some((store) => store.isAuthorized);

  return (
    <nav className="bg-[#0E1621] py-4 fixed top-0 left-0 w-full z-50 shadow-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 md:px-12">
        {/* Logo wrapped in Link to navigate to appropriate page based on auth status */}
        <Link
          to={
            isAuthenticated && user?.role === "businessOwner"
              ? "/businessOwner/homePage"
              : "/"
          }
        >
          <img
            src={logo}
            alt="Pocket POS Logo"
            className="h-14 cursor-pointer"
          />
        </Link>

        {/* Navigation Links */}
        <div className="flex space-x-6 text-white text-sm">
          {isAuthenticated && user?.role === "businessOwner" ? (
            <Link to="/businessOwner/dashboard" className="hover:underline">
              Dashboard
            </Link>
          ) : (
            <Link to="/login" className="hover:underline">
              Login
            </Link>
          )}

          {isAuthenticated && user?.role === "businessOwner" ? (
            <Link to="/businessOwner/myBusiness" className="hover:underline">
              My Stores
            </Link>
          ) : (
            <Link to="/register" className="hover:underline">
              Signup
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default HomePageHeader;

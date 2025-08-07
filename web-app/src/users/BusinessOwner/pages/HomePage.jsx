import heroImage from "../../../assets/hero.jpg"; // Hero image
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const HomePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="text-[#0E1621] max-w-6xl mx-auto px-6 md:px-12 mt-20">
      {/* Hero Section */}
      <section className="py-16 flex flex-col md:flex-row items-center justify-between">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold">
            {isAuthenticated && user?.role === "businessOwner"
              ? `Welcome, ${user?.fullName || "User"}!`
              : "WELCOME!"}
          </h1>
          <p className="text-gray-600 mt-2">
            Register your business now to avail out services as per your
            subscription plan.
          </p>
          <button
            className="bg-green-500 text-white px-6 py-2 mt-4 rounded-lg cursor-pointer hover:bg-green-600 transition-colors duration-200"
            onClick={() => navigate("/businessOwner/myBusiness")}
          >
            + Add Store
          </button>
        </div>
        <img
          src={heroImage}
          alt="POS System Dashboard"
          className="h-80 md:h-96 w-auto mt-6 md:mt-0"
        />
      </section>
    </div>
  );
};

export default HomePage;

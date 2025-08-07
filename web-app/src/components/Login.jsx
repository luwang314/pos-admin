import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import { FaEnvelope, FaLock } from "react-icons/fa";
import { IoEyeOffOutline, IoEyeOutline, IoArrowBack } from "react-icons/io5"; // Import IoArrowBack
import { useDispatch, useSelector } from "react-redux";
import { loginUser, loginSuperAdmin } from "../store/authslice";
import { toast } from "react-toastify"; // Import the toast function

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.loading.loading);

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleSubmit = (e) => {
    e.preventDefault();
    // loading(true);
    // Validate email and password fields
    if (!email || !password) {
      toast.error("Both fields are required!");
      return; // Stop the submission if either field is empty
    }
    // ✅ Check for hardcoded superAdmin credentials (env)
    if (email === "admin2025@gmail.com" && password === "Admin2025+") {
      dispatch(loginSuperAdmin({ email, password }));
    } else {
      dispatch(loginUser({ email, password }));
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "businessOwner") {
        navigate("/businessOwner/homePage"); // Redirect business owners to root route
      } else if (user.role === "salesPerson") {
        navigate("/salesPerson/dashboard"); // Redirect regular users
      } else if (user.role === "superAdmin") {
        navigate("/superAdmin/dashboard"); // ✅ redirect for super admin
      }
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#101A25] relative">
      {/* Back Arrow */}
      <IoArrowBack
        className="absolute top-20 left-20 text-white text-2xl cursor-pointer hover:text-gray-400"
        onClick={() => navigate("/")} // Navigate back to home
      />

      <div className="w-96 p-6 bg-gray-900 rounded-2xl shadow-lg text-white">
        <h2 className="text-2xl font-semibold text-center mb-6">Log in</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm mb-1">Email</label>
            <div className="flex items-center bg-gray-800 p-3 rounded-lg">
              <FaEnvelope className="text-gray-400 mr-2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm mb-1">Password</label>
            <div className="flex items-center bg-gray-800 p-3 rounded-lg relative">
              <FaLock className="text-gray-400 mr-2" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-5/6 bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
              />
              <button
                type="button"
                className="absolute right-3 text-gray-400 cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <IoEyeOutline /> : <IoEyeOffOutline />}
              </button>
            </div>
          </div>

          <div className="text-right text-sm text-white-400 mb-4">
            <a href="/forgotPassword" className="hover:underline">
              Forgot Password?
            </a>
          </div>
          {/* <div className="text-right text-sm text-gray-400 mb-4">
            <Link to="/sales-person/forgot-password" className="hover:underline">
          Forgot Password?
            </Link>
          </div> */}

          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 text-black font-semibold py-3 rounded-lg cursor-pointer"
            disabled={loading}
          >
            {loading ? "Loading..." : "Login"}{" "}
            {/* Change button text to 'Loading...' */}
          </button>

          {/* Sign-up Link */}
          <div className="text-center text-sm text-white mt-4">
            Don't have an account?{" "}
            <a href="/register" className="text-green-400 hover:underline">
              Sign up
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;

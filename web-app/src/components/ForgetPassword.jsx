import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope } from "react-icons/fa";
import { IoArrowBack } from "react-icons/io5";
import { toast } from "react-toastify";
import "react-toastify";
import axios from "axios";
import {
  FaLock,
} from "react-icons/fa";
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userId, setUserId] = useState(null);

  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false,
  });

  // 🔹 Send OTP to Email
  const handleSendOTP = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8082/api/users/businessOwner/send-OTP", { email });
      toast.success(res.data.message);
      setStep(2);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send OTP");
    }
  };

  // 🔹 Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8082/api/users/businessOwner/verify-OTP", { resetToken: otp });
      toast.success(res.data.message);
      setUserId(res.data.userId);
      setStep(3);
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP");
    }
  };

  // 🔹 Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    // Validate password
    if (!passwordCriteria.length || !passwordCriteria.uppercase || !passwordCriteria.lowercase || !passwordCriteria.number || !passwordCriteria.specialChar) {
      toast.error("Password does not meet the required criteria");
      return;
    }

    try {
      const res = await axios.post(`http://localhost:8082/api/users/businessOwner/reset-password/${userId}`, {
        newPassword: password,
        confirmPassword,
      });
      toast.success(res.data.message);
      navigate("/login"); // Redirect to login page after success
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    }
  };

  // 🔹 Password validation
  const validatePassword = (password) => {
    const updatedCriteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    setPasswordCriteria(updatedCriteria);
  };

  useEffect(() => {
    if (password) {
      validatePassword(password);
    }
  }, [password]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#101A25]">
      <div className="w-full max-w-md p-6 bg-opacity-20 bg-gray-900 rounded-lg shadow-md text-white text-center relative">
        {/* 🔹 Back Button */}
        <button onClick={() => navigate(-1)} className="absolute left-4 top-4 text-white text-2xl cursor-pointer">
          <IoArrowBack />
        </button>

        <h2 className="text-2xl font-semibold mb-6">Forgot Password</h2>

        <form onSubmit={step === 1 ? handleSendOTP : step === 2 ? handleVerifyOTP : handleResetPassword}>
          {/* 🔹 Step 1: Enter Email */}
          {step === 1 && (
            <div className="mb-4 text-left">
              <label className="block text-sm mb-1">Email</label>
              <div className="flex items-center bg-gray-800 p-3 rounded-lg">
                <FaEnvelope className="text-gray-400 mr-1" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full bg-transparent focus:outline-none text-white"
                  required
                />
              </div>
            </div>
          )}

          {/* 🔹 Step 2: Enter OTP */}
          {step === 2 && (
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-4 py-2 pl-10 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <span className="absolute left-3 top-2.5 text-white">🔑</span>
            </div>
          )}

          {/* 🔹 Step 3: Reset Password */}
          {step === 3 && (
            <>
              <div className="relative mb-4">
                <input
                  type="password"
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 pl-10 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <FaLock className="text-gray-400 mr-2" />
              </div>
              <div className="relative mb-4">
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2 pl-10 bg-gray-700 text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <FaLock className="text-gray-400 mr-2" />
              </div>

              {/* Password Validation */}
              <div className="text-left text-sm mt-2">
                <p className={`text-${passwordCriteria.length ? 'green' : 'red'}-500`}>• At least 8 characters</p>
                <p className={`text-${passwordCriteria.uppercase ? 'green' : 'red'}-500`}>• At least one uppercase letter</p>
                <p className={`text-${passwordCriteria.lowercase ? 'green' : 'red'}-500`}>• At least one lowercase letter</p>
                <p className={`text-${passwordCriteria.number ? 'green' : 'red'}-500`}>• At least one number</p>
                <p className={`text-${passwordCriteria.specialChar ? 'green' : 'red'}-500`}>• At least one special character</p>
              </div>
            </>
          )}

          {/* 🔹 Submit Button */}
          <button type="submit" className="w-full py-2 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer">
            {step === 1 ? "Send OTP" : step === 2 ? "Verify OTP" : "Reset Password"}
          </button>
        </form>

        {/* Toast Notifications */}
      </div>
    </div>
  );
}

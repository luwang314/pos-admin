import axios from "axios";

const API_URL = "http://localhost:8082/api/users/businessOwner";

// Send OTP Request
export const sendOTP = async (email) => {
  const response = await axios.post(`${API_URL}/send-OTP`, { email });
  return response.data;
};

// Verify OTP
export const verifyOTP = async (otp) => {
  const response = await axios.post(`${API_URL}/verify-OTP`, { resetToken: otp });
  return response.data;
};

// Reset Password
export const resetPassword = async (userId, newPassword, confirmPassword) => {
  const response = await axios.post(`${API_URL}/reset-password/${userId}`, {
    newPassword,
    confirmPassword,
  });
  return response.data;
};

import { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { FaSpinner, FaEye, FaEyeSlash } from "react-icons/fa";
import { MdImage } from "react-icons/md";
import { salesPersonApi } from "../../../utils/api";

const AddSalesPersonModal = ({ isOpen, onClose, storeId, onSuccess }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    contactNumber: "",
    password: "",
    confirmPassword: "",
    salary: "",
    commission: "",
    shiftTimeStart: "",
    shiftTimeEnd: "",
    profileImage: null,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dispatch = useDispatch();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        profileImage: file,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    if (!formData.contactNumber.trim())
      newErrors.contactNumber = "Contact number is required";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    if (!formData.salary) newErrors.salary = "Salary is required";
    if (!formData.commission) newErrors.commission = "Commission is required";
    if (!formData.shiftTimeStart)
      newErrors.shiftTimeStart = "Shift start time is required";
    if (!formData.shiftTimeEnd)
      newErrors.shiftTimeEnd = "Shift end time is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const formDataToSend = new FormData();

      // Append all text fields
      formDataToSend.append("email", formData.email);
      formDataToSend.append("fullName", formData.fullName);
      formDataToSend.append("contactNumber", formData.contactNumber);
      formDataToSend.append("salary", formData.salary);
      formDataToSend.append("commission", formData.commission);
      formDataToSend.append("shiftTimeStart", formData.shiftTimeStart);
      formDataToSend.append("shiftTimeEnd", formData.shiftTimeEnd);
      formDataToSend.append("password", formData.password);
      formDataToSend.append("storeID", storeId);

      // Append file if exists
      if (formData.profileImage) {
        formDataToSend.append("profileImage", formData.profileImage);
      }

      const response = await salesPersonApi.registerSalesPerson(formDataToSend);
      toast.success(response.message || "Salesperson added successfully!");
      onClose();
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error adding salesperson:", error);
      toast.error(
        error.response?.data?.error ||
          "Failed to add salesperson. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex justify-center items-center z-50">
      <div className="fixed inset-0 bg-gray-900/90"></div>
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg w-full max-w-2xl mx-4 my-4 sm:my-0 relative overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 cursor-pointer"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <h2 className="text-lg text-left font-semibold mb-4">
          Add New Salesperson
        </h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
        >
          <div>
            <label className="block text-left font-medium">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              disabled={isLoading}
            />
            {errors.fullName && (
              <p className="text-red-500 text-xs text-left">
                {errors.fullName}
              </p>
            )}

            <label className="block text-left font-medium mt-3">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-red-500 text-xs text-left">{errors.email}</p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Contact Number
            </label>
            <input
              type="text"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              disabled={isLoading}
            />
            {errors.contactNumber && (
              <p className="text-red-500 text-xs text-left">
                {errors.contactNumber}
              </p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Salary
            </label>
            <input
              type="number"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              disabled={isLoading}
            />
            {errors.salary && (
              <p className="text-red-500 text-xs text-left">{errors.salary}</p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Profile Image
            </label>
            <div className="border p-3 rounded w-full text-center">
              <p className="text-gray-600 text-sm">Profile Image</p>
              <label
                className={`flex items-center bg-gray-200 p-2 rounded-md ${
                  isLoading ? "cursor-not-allowed opacity-70" : "cursor-pointer"
                }`}
              >
                <MdImage className="text-gray-800 mr-2" />
                <span className="text-gray-800 truncate text-xs w-full max-w-xs">
                  {formData.profileImage
                    ? formData.profileImage.name
                    : "Choose Image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isLoading}
                />
              </label>
              {formData.profileImage && (
                <img
                  src={URL.createObjectURL(formData.profileImage)}
                  alt="Profile Preview"
                  className="mt-2 w-full h-24 object-cover rounded-md"
                />
              )}
              {errors.profileImage && (
                <p className="text-red-500 text-xs text-left">
                  {errors.profileImage}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm text-left font-medium mt-1">
              Commission (%)
            </label>
            <input
              type="number"
              name="commission"
              value={formData.commission}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              disabled={isLoading}
            />
            {errors.commission && (
              <p className="text-red-500 text-xs text-left">
                {errors.commission}
              </p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Shift Start Time
            </label>
            <input
              type="time"
              name="shiftTimeStart"
              value={formData.shiftTimeStart}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1 cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              disabled={isLoading}
            />
            {errors.shiftTimeStart && (
              <p className="text-red-500 text-xs text-left">
                {errors.shiftTimeStart}
              </p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Shift End Time
            </label>
            <input
              type="time"
              name="shiftTimeEnd"
              value={formData.shiftTimeEnd}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1 cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              disabled={isLoading}
            />
            {errors.shiftTimeEnd && (
              <p className="text-red-500 text-xs text-left">
                {errors.shiftTimeEnd}
              </p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1 pr-10"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs text-left">
                {errors.password}
              </p>
            )}

            <label className="block text-sm text-left font-medium mt-3">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1 pr-10"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs text-left">
                {errors.confirmPassword}
              </p>
            )}

            <div className="col-span-1 sm:col-span-2 flex justify-center gap-4 sm:gap-7 mt-4">
              <button
                type="button"
                className="bg-red-500 text-white px-4 sm:px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-red-600 hover:shadow-lg"
                onClick={() => {
                  onClose();
                  setFormData({
                    fullName: "",
                    email: "",
                    contactNumber: "",
                    password: "",
                    confirmPassword: "",
                    salary: "",
                    commission: "",
                    shiftTimeStart: "",
                    shiftTimeEnd: "",
                    profileImage: null,
                  });
                  setErrors({});
                }}
                disabled={isLoading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={`bg-green-500 text-white px-4 sm:px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-green-600 hover:shadow-lg flex items-center ${
                  isLoading ? "opacity-70" : ""
                }`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                    Adding...
                  </>
                ) : (
                  "Add"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSalesPersonModal;

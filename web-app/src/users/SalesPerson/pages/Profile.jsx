import { useState, useEffect, useRef } from "react";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaSave,
  FaEdit,
  FaCamera,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { MdPerson, MdEmail, MdPhone, MdSchedule, MdWork } from "react-icons/md";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { useDispatch, useSelector } from "react-redux";
import { salesPersonApi } from "../../../utils/api";
import { setUser } from "../../../store/authslice";
import { setLoading } from "../../../store/loadingSlice";

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.loading);
  const [isEditing, setIsEditing] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordOverlay, setShowPasswordOverlay] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [hasNewImage, setHasNewImage] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    contactNumber: "",
    profileImage: null,
    profileImageFile: null,
    shiftTimeStart: "",
    shiftTimeEnd: "",
  });
  const [originalData, setOriginalData] = useState({
    fullName: "",
    contactNumber: "",
    profileImage: null,
    profileImageFile: null,
    shiftTimeStart: "",
    shiftTimeEnd: "",
  });
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const passwordRef = useRef(null);
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false,
  });
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (user) {
      console.log("User data:", user);
      setDisplayName(user.fullName || "");
      const initialData = {
        fullName: user.fullName || "",
        contactNumber: user.contactNumber || user.phoneNumber || "",
        profileImage: user.profileImage || null,
        profileImageFile: user.profileImageFile || null,
        shiftTimeStart: user.shiftTimeStart || "",
        shiftTimeEnd: user.shiftTimeEnd || "",
      };
      setFormData(initialData);
      setOriginalData(initialData);
      setHasChanges(false);
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setHasChanges(true);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check if file is an image
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          profileImage: reader.result,
          profileImageFile: file,
        }));
        setHasNewImage(true);
        setHasChanges(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(setLoading(true));
      const formDataToSend = new FormData();

      // Always include fullName and contactNumber, even if unchanged
      formDataToSend.append("fullName", formData.fullName || user.fullName);
      formDataToSend.append(
        "contactNumber",
        formData.contactNumber || user.contactNumber
      );

      // Only append profileImage if it's a new one
      if (formData.profileImageFile) {
        formDataToSend.append("profileImage", formData.profileImageFile);
      }

      const response = await salesPersonApi.updateProfile(formDataToSend);
      dispatch(setUser(response.user));
      setIsEditing(false);
      setHasNewImage(false);
      setHasChanges(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.response?.data?.error || "Failed to update profile");
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Revert changes when exiting edit mode without saving
      setFormData(originalData);
      setHasNewImage(false);
      setHasChanges(false);
    }
    setIsEditing(!isEditing);
  };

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
    if (Object.values(passwordCriteria).every((criterion) => criterion)) {
      setShowPasswordOverlay(false);
    }
  }, [passwordCriteria]);

  const passwordStrengthOverlay = (
    <div className="relative top-2 left-0 w-full bg-black p-4 rounded-md text-white shadow-lg">
      <ul className="space-y-2">
        {[
          { label: "At least 8 characters", key: "length" },
          { label: "At least one uppercase letter", key: "uppercase" },
          { label: "At least one lowercase letter", key: "lowercase" },
          { label: "At least one number", key: "number" },
          { label: "At least one special character", key: "specialChar" },
        ].map(({ label, key }) => (
          <li key={key} className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={passwordCriteria[key]}
              disabled
              className="peer hidden"
            />
            <div className="w-4 h-4 border-2 border-gray-400 rounded-md flex items-center justify-center peer-checked:border-green-500 peer-checked:bg-green-500">
              {passwordCriteria[key] && (
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
              )}
            </div>
            <span
              className={`ml-2 ${
                passwordCriteria[key] ? "text-green-500" : "text-gray-400"
              }`}
            >
              {label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  const handleClickOutside = (e) => {
    if (passwordRef.current && !passwordRef.current.contains(e.target)) {
      setShowPasswordOverlay(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    try {
      if (!Object.values(passwordCriteria).every((criterion) => criterion)) {
        toast.error(
          "Please fulfill all password conditions before proceeding."
        );
        return;
      }
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
      }

      dispatch(setLoading(true));
      await salesPersonApi.updatePassword({
        currentPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      });

      setShowPasswordModal(false);
      setPasswordData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setPasswordCriteria({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        specialChar: false,
      });
      toast.success("Password updated successfully");
    } catch (error) {
      console.error("Password update error:", error);
      toast.error(error.response?.data?.error || "Failed to update password");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <input
                  type="file"
                  id="profileImageInput"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <div
                  className={`border-2 p-1 rounded-xl w-24 h-24 text-center cursor-pointer transition-colors shadow-sm relative ${
                    isEditing
                      ? "border-blue-500 hover:border-blue-600"
                      : "border-gray-200"
                  }`}
                  onClick={() => {
                    if (isEditing) {
                      document.getElementById("profileImageInput").click();
                    } else if (formData.profileImage) {
                      setShowImagePreview(true);
                    }
                  }}
                >
                  {formData.profileImage ? (
                    <img
                      src={formData.profileImage}
                      alt="Profile"
                      className="w-full h-full object-cover rounded-lg cursor-pointer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-lg cursor-pointer">
                      <MdPerson className="text-5xl" />
                    </div>
                  )}
                  {isEditing && !hasNewImage && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-800 bg-opacity-5 rounded-lg">
                      <FaCamera className="text-white text-xl" />
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
                  {displayName}
                  <button
                    onClick={handleEditToggle}
                    className="ml-3 p-1.5 text-gray-500 hover:text-blue-500 transition-colors duration-200 cursor-pointer"
                  >
                    {isEditing ? (
                      <FaSave className="text-xl" />
                    ) : (
                      <FaEdit className="text-xl" />
                    )}
                  </button>
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    <span className="flex items-center gap-1">Active</span>
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswordModal(true)}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 cursor-pointer text-base"
            >
              <FaLock className="text-lg" />
              <span>Change Password</span>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Full Name
                    {isEditing && (
                      <span className="ml-2 text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                        Editable
                      </span>
                    )}
                  </label>
                  <div
                    className={`flex items-center border p-3 rounded-lg mt-2 transition-all duration-300 ${
                      isEditing ? "bg-gray-50 border-gray-300" : "bg-gray-50"
                    }`}
                  >
                    <FaUser className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full outline-none bg-transparent text-gray-800 transition-all duration-300 text-base ${
                        !isEditing
                          ? "cursor-not-allowed hover:bg-gray-100"
                          : "cursor-text"
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Email
                  </label>
                  <div className="flex items-center border p-3 rounded-lg mt-2 bg-gray-50">
                    <FaEnvelope className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="email"
                      value={user?.email || ""}
                      disabled
                      className="w-full outline-none bg-transparent text-gray-800 cursor-not-allowed hover:bg-gray-100 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Contact Number
                    {isEditing && (
                      <span className="ml-2 text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                        Editable
                      </span>
                    )}
                  </label>
                  <div
                    className={`flex items-center border p-3 rounded-lg mt-2 transition-all duration-300 ${
                      isEditing ? "bg-gray-50 border-gray-300" : "bg-gray-50"
                    }`}
                  >
                    <MdPhone className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="tel"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full outline-none bg-transparent text-gray-800 transition-all duration-300 text-base ${
                        !isEditing
                          ? "cursor-not-allowed hover:bg-gray-100"
                          : "cursor-text"
                      }`}
                      placeholder="Enter your contact number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Member Since
                  </label>
                  <div className="flex items-center border p-3 rounded-lg mt-2 bg-gray-50">
                    <MdSchedule className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="text"
                      value={
                        user?.createdAt
                          ? format(new Date(user.createdAt), "MMMM d, yyyy")
                          : "Not available"
                      }
                      disabled
                      className="w-full outline-none bg-transparent text-gray-800 cursor-not-allowed hover:bg-gray-100 text-base"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Salary
                  </label>
                  <div className="flex items-center border p-3 rounded-lg mt-2 bg-gray-50">
                    <MdWork className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="text"
                      value={
                        user?.salary ? `Nu. ${user.salary}` : "Not available"
                      }
                      disabled
                      className="w-full outline-none bg-transparent text-gray-800 cursor-not-allowed hover:bg-gray-100 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Commission (%)
                  </label>
                  <div className="flex items-center border p-3 rounded-lg mt-2 bg-gray-50">
                    <MdWork className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="number"
                      value={user?.commission || "Not available"}
                      disabled
                      className="w-full outline-none bg-transparent text-gray-800 cursor-not-allowed hover:bg-gray-100 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Shift Start Time
                  </label>
                  <div className="flex items-center border p-3 rounded-lg mt-2 bg-gray-50">
                    <MdSchedule className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="time"
                      name="shiftTimeStart"
                      value={formData.shiftTimeStart}
                      disabled
                      className="w-full outline-none bg-transparent text-gray-800 cursor-not-allowed hover:bg-gray-100 text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-left text-base font-medium text-gray-700">
                    Shift End Time
                  </label>
                  <div className="flex items-center border p-3 rounded-lg mt-2 bg-gray-50">
                    <MdSchedule className="text-gray-500 mr-3 text-lg" />
                    <input
                      type="time"
                      name="shiftTimeEnd"
                      value={formData.shiftTimeEnd}
                      disabled
                      className="w-full outline-none bg-transparent text-gray-800 cursor-not-allowed hover:bg-gray-100 text-base"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-8">
              {isEditing && (
                <button
                  type="submit"
                  disabled={!hasChanges || loading}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors duration-200 text-base ${
                    hasChanges && !loading
                      ? "bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <FaSave className="text-lg" />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 flex justify-center items-center z-50">
          <div className="fixed inset-0 bg-gray-900/90"></div>
          <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg w-full max-w-2xl mx-4 my-4 sm:my-0 relative overflow-y-auto">
            <button
              onClick={() => {
                setShowPasswordModal(false);
                setPasswordData({
                  oldPassword: "",
                  newPassword: "",
                  confirmPassword: "",
                });
              }}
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
              Change Password
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !Object.values(passwordCriteria).every(
                    (criterion) => criterion
                  )
                ) {
                  toast.error(
                    "Please fulfill all password conditions before proceeding."
                  );
                  return;
                }
                if (passwordData.newPassword !== passwordData.confirmPassword) {
                  toast.error("Passwords do not match!");
                  return;
                }
                handlePasswordUpdate(e);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-left font-medium">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordData.oldPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        oldPassword: e.target.value,
                      }))
                    }
                    className="w-full border p-2 rounded mt-1 pr-10"
                    placeholder="Enter current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="relative" ref={passwordRef}>
                <label className="block text-left font-medium">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordData.newPassword}
                    onChange={(e) => {
                      setPasswordData((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }));
                      validatePassword(e.target.value);
                    }}
                    onFocus={() => setShowPasswordOverlay(true)}
                    className="w-full border p-2 rounded mt-1 pr-10"
                    placeholder="Enter new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {showPasswordOverlay && passwordStrengthOverlay}
              </div>

              <div>
                <label className="block text-left font-medium">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    className="w-full border p-2 rounded mt-1 pr-10"
                    placeholder="Confirm new password"
                    required
                    disabled={
                      !Object.values(passwordCriteria).every(
                        (criterion) => criterion
                      )
                    }
                    onFocus={(e) => {
                      if (
                        !Object.values(passwordCriteria).every(
                          (criterion) => criterion
                        )
                      ) {
                        toast.error(
                          "Please fulfill all password conditions before proceeding."
                        );
                        e.target.blur();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="flex justify-center gap-4 sm:gap-7 mt-6">
                <button
                  type="button"
                  disabled={loading}
                  className={`bg-red-500 text-white px-4 sm:px-6 py-2 rounded-lg transition duration-300 hover:bg-red-600 hover:shadow-lg ${
                    loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                  }`}
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordData({
                      oldPassword: "",
                      newPassword: "",
                      confirmPassword: "",
                    });
                    setPasswordCriteria({
                      length: false,
                      uppercase: false,
                      lowercase: false,
                      number: false,
                      specialChar: false,
                    });
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`bg-green-500 text-white px-4 sm:px-6 py-2 rounded-lg transition duration-300 hover:bg-green-600 hover:shadow-lg ${
                    loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                  }`}
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {showImagePreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-lg max-w-2xl w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Profile Image Preview</h3>
              <button
                onClick={() => setShowImagePreview(false)}
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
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
            </div>
            <div className="relative">
              <img
                src={formData.profileImage}
                alt="Profile Preview"
                className="w-full h-auto rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;

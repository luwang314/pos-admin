import { useState, useEffect } from "react";
import { MdImage } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { addStore, resetAddStoreSuccess } from "../../../store/storeSlice";
import { toast } from "react-toastify";

const AddStoreModal = ({ isOpen, onClose }) => {
  const [errors, setErrors] = useState({});
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [formData, setFormData] = useState({
    storeName: "",
    storeType: "",
    licenseNumber: "",
    subscriptionPlan: "",
    storeContactNumber: "",
    storeEmail: "",
    websiteUrl: "",
    licenseImage: null,
    logo: null,
  });
  const { loading, error, addStoreSuccess, onboardingUrl } = useSelector(
    (state) => state.store
  );
  const dispatch = useDispatch();

  const storeTypes = ["Retail", "Service", "E-commerce", "Restaurant"];

  // Close modal on successful store addition
  useEffect(() => {
    if (addStoreSuccess && !error) {
      setShowOnboardingModal(true);
      // Reset form data
      setFormData({
        storeName: "",
        storeType: "",
        licenseNumber: "",
        subscriptionPlan: "",
        storeContactNumber: "",
        storeEmail: "",
        websiteUrl: "",
        licenseImage: null,
        logo: null,
      });
      setErrors({});
    }
  }, [addStoreSuccess, error]);

  const handleCompleteOnboarding = () => {
    window.open(onboardingUrl, "_blank");
    setShowOnboardingModal(false);
    onClose();
    dispatch(resetAddStoreSuccess());
  };

  const handleSkipOnboarding = () => {
    setShowOnboardingModal(false);
    onClose();
    dispatch(resetAddStoreSuccess());
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        [field]: file,
      });
    }
  };

  const validateForm = () => {
    let newErrors = {};

    if (!formData.storeName.trim())
      newErrors.storeName = "Store name is required.";
    if (!formData.storeType) newErrors.storeType = "Store type is required.";
    if (!formData.licenseNumber.trim())
      newErrors.licenseNumber = "License number is required.";
    if (
      !formData.storeContactNumber.trim() ||
      !/^\d+$/.test(formData.storeContactNumber)
    ) {
      newErrors.storeContactNumber = "Valid contact number is required.";
    }
    if (
      !formData.storeEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.storeEmail)
    ) {
      newErrors.storeEmail = "Valid email is required.";
    }
    if (!formData.licenseImage)
      newErrors.licenseImage = "License image is required.";
    if (!formData.logo) newErrors.logo = "Business logo is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) return;

    // Check if required images are selected
    if (!formData.licenseImage || !formData.logo) {
      toast.error("Please upload both License Image and Store Logo.");
      return;
    }

    // Dispatch the addStore action
    dispatch(addStore(formData));
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-gray-300 bg-opacity-50 flex justify-center items-center mt-23">
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-4xl">
          <h2 className="text-lg text-left font-semibold mb-4">
            Register your business
          </h2>
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>Trial Subscription:</strong> Your store will be registered
              with a Trial subscription. You can upgrade to Basic or Premium
              plans before it expires. You will be notified in the mail.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-left font-medium">Store Name</label>
              <input
                type="text"
                name="storeName"
                value={formData.storeName}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1"
                disabled={loading}
              />
              {errors.storeName && (
                <p className="text-red-500 text-xs text-left">
                  {errors.storeName}
                </p>
              )}

              <label className="block text-left font-medium mt-3">
                Store Type
              </label>
              <select
                name="storeType"
                value={formData.storeType}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1"
                disabled={loading}
              >
                <option value="">Select Type</option>
                {storeTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.storeType && (
                <p className="text-red-500 text-xs text-left">
                  {errors.storeType}
                </p>
              )}

              <label className="block text-sm text-left font-medium mt-3">
                License Number
              </label>
              <input
                type="text"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1"
                disabled={loading}
              />
              {errors.licenseNumber && (
                <p className="text-red-500 text-xs text-left">
                  {errors.licenseNumber}
                </p>
              )}

              <label className="block text-sm text-left font-medium mt-3">
                Images
              </label>
              <div className="flex gap-3 mt-1">
                <div className="border p-3 rounded w-50 text-center">
                  <p className="text-gray-600 text-sm">License Image</p>
                  <label
                    className={`flex items-center bg-gray-200 p-2 rounded-md ${
                      loading
                        ? "cursor-not-allowed opacity-70"
                        : "cursor-pointer"
                    }`}
                  >
                    <MdImage className="text-gray-800 mr-2" />
                    <span className="text-gray-800 truncate text-xs w-full max-w-xs">
                      {formData.licenseImage
                        ? formData.licenseImage.name
                        : "Choose Image"}
                    </span>
                    <input
                      type="file"
                      name="licenseImage"
                      onChange={(e) => handleFileChange(e, "licenseImage")}
                      className="hidden"
                      disabled={loading}
                    />
                  </label>
                  {formData.licenseImage && (
                    <img
                      src={URL.createObjectURL(formData.licenseImage)}
                      alt="License Image"
                      className="mt-2 w-full h-24 object-cover rounded-md"
                    />
                  )}
                  {errors.licenseImage && (
                    <p className="text-red-500 text-left text-xs">
                      {errors.licenseImage}
                    </p>
                  )}
                </div>
                <div className="border p-4 rounded w-50 text-center">
                  <p className="text-gray-600 text-sm">Store Logo</p>
                  <label
                    className={`flex items-center bg-gray-200 p-2 rounded-md ${
                      loading
                        ? "cursor-not-allowed opacity-70"
                        : "cursor-pointer"
                    }`}
                  >
                    <MdImage className="text-gray-800 mr-2" />
                    <span className="text-gray-800 truncate text-xs w-full max-w-xs">
                      {formData.logo ? formData.logo.name : "Choose Image"}
                    </span>
                    <input
                      type="file"
                      name="logo"
                      onChange={(e) => handleFileChange(e, "logo")}
                      className="hidden"
                      disabled={loading}
                    />
                  </label>
                  {formData.logo && (
                    <img
                      src={URL.createObjectURL(formData.logo)}
                      alt="Store Logo"
                      className="mt-2 w-full h-24 object-cover rounded-md"
                    />
                  )}
                  {errors.logo && (
                    <p className="text-red-500 text-xs text-left">
                      {errors.logo}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-left font-medium mt-4">
                Website URL (optional)
              </label>
              <input
                type="text"
                name="websiteUrl"
                value={formData.websiteUrl}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1"
                disabled={loading}
              />
              {errors.websiteUrl && (
                <p className="text-red-500 text-left text-xs">
                  {errors.websiteUrl}
                </p>
              )}

              <label className="block text-sm text-left font-medium mt-3">
                Store Contact Number
              </label>
              <input
                type="text"
                name="storeContactNumber"
                value={formData.storeContactNumber}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1"
                disabled={loading}
              />
              {errors.storeContactNumber && (
                <p className="text-red-500 text-left text-xs">
                  {errors.storeContactNumber}
                </p>
              )}

              <label className="block text-sm font-medium mt-3 text-left">
                Store Email
              </label>
              <input
                type="email"
                name="storeEmail"
                value={formData.storeEmail}
                onChange={handleChange}
                className="w-full border p-2 rounded mt-1"
                disabled={loading}
              />
              {errors.storeEmail && (
                <p className="text-red-500 text-left text-xs">
                  {errors.storeEmail}
                </p>
              )}

              <div className="col-span-2 flex justify-center gap-7 mt-4">
                <button
                  type="button"
                  className="bg-red-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-red-600 hover:shadow-lg"
                  onClick={() => {
                    onClose(); // Close the modal
                    setFormData({
                      storeName: "",
                      storeType: "",
                      licenseNumber: "",
                      subscriptionPlan: "",
                      storeContactNumber: "",
                      storeEmail: "",
                      websiteUrl: "",
                      licenseImage: null,
                      logo: null,
                    }); // Reset form data
                    setErrors({}); // Clear errors
                  }}
                  disabled={loading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={`bg-green-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-green-600 hover:shadow-lg flex items-center ${
                    loading ? "opacity-70" : ""
                  }`}
                  disabled={loading}
                >
                  {loading ? (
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

      {/* Onboarding Modal */}
      {showOnboardingModal && (
        <div className="fixed inset-0 bg-gray-300 bg-opacity-50 flex justify-center items-center mt-23">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">
              Complete Your Store Setup
            </h2>
            <p className="mb-4">
              Your store has been created successfully! To start accepting
              payments, you need to complete the Stripe onboarding process.
            </p>
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={handleSkipOnboarding}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Skip for Now
              </button>
              <button
                onClick={handleCompleteOnboarding}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
              >
                Complete Onboarding
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AddStoreModal;

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchStoreById, clearSelectedStore } from "../../../store/storeSlice";
import {
  MdStore,
  MdEmail,
  MdPhone,
  MdLanguage,
  MdBusiness,
  MdArrowBack,
  MdEdit,
  MdDelete,
  MdCheckCircle,
  MdPendingActions,
} from "react-icons/md";
import { FaSpinner } from "react-icons/fa";
import { toast } from "react-toastify";

const StoreDetails = () => {
  const { storeID } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedStore, error } = useSelector((state) => state.store);
  const { loading } = useSelector((state) => state.loading);

  useEffect(() => {
    if (storeID) {
      dispatch(fetchStoreById(storeID))
        .unwrap()
        .then((result) => {
          console.log("Store details fetched successfully:", result);
        })
        .catch((error) => {
          console.error("Error fetching store details:", error);
          toast.error(error || "Failed to fetch store details");
        });
    } else {
      toast.error("Invalid store ID. Please select a valid store.");
      navigate("/businessOwner/myBusiness");
    }

    return () => {
      dispatch(clearSelectedStore());
    };
  }, [dispatch, storeID, navigate]);

  const handleBack = () => {
    navigate("/businessOwner/myBusiness");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="animate-spin text-4xl text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">Error!</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
        <button
          onClick={handleBack}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-blue-600 hover:shadow-lg flex items-center space-x-2"
        >
          <MdArrowBack />
          <span>Back to My Stores</span>
        </button>
      </div>
    );
  }

  if (!selectedStore) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">No Store Found!</strong>
          <span className="block sm:inline">
            Please select a store to view details.
          </span>
        </div>
        <button
          onClick={handleBack}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-blue-600 hover:shadow-lg flex items-center space-x-2"
        >
          <MdArrowBack />
          <span>Back to My Stores</span>
        </button>
      </div>
    );
  }
  return (
    <div className="p-4 sm:p-6 md:px-8 lg:px-12 max-w-6xl mx-auto mt-8 sm:mt-12 lg:mt-20 w-full">
      <div className="mb-4 sm:mb-6">
        <button
          onClick={handleBack}
          className="text-black hover:text-gray-400 transition-colors"
        >
          <MdArrowBack className="text-2xl cursor-pointer" />
        </button>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
          <h2 className="text-lg sm:text-xl text-left font-semibold">
            Store Details
          </h2>
          <div className="mt-2 sm:mt-0">
            <span
              className={`px-4 py-2 rounded-full text-white flex items-center ${
                selectedStore.isAuthorized ? "bg-green-500" : "bg-yellow-500"
              }`}
            >
              {selectedStore.isAuthorized ? (
                <MdCheckCircle className="h-5 w-5 mr-1" />
              ) : (
                <MdPendingActions className="h-5 w-5 mr-1" />
              )}
              {selectedStore.isAuthorized ? "Authorized" : "Pending"}
            </span>
          </div>
        </div>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-left font-medium">Store Name</label>
              <input
                type="text"
                value={selectedStore.storeName || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-left font-medium">Store Type</label>
              <input
                type="text"
                value={selectedStore.storeType || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                License Number
              </label>
              <input
                type="text"
                value={selectedStore.licenseNumber || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Images
              </label>
              <div className="flex flex-col sm:flex-row gap-3 mt-1">
                <div className="border p-3 rounded w-full sm:w-1/2 text-center">
                  <p className="text-gray-600 text-sm">License Image</p>
                  {selectedStore.licenseImage ? (
                    <img
                      src={selectedStore.licenseImage}
                      alt="License"
                      className="mt-2 w-full h-24 object-cover rounded-md"
                    />
                  ) : (
                    <div className="mt-2 h-24 flex items-center justify-center text-gray-400">
                      No image provided
                    </div>
                  )}
                </div>
                <div className="border p-4 rounded w-full sm:w-1/2 text-center">
                  <p className="text-gray-600 text-sm">Store Logo</p>
                  {selectedStore.logo ? (
                    <img
                      src={selectedStore.logo}
                      alt="Store Logo"
                      className="mt-2 w-full h-24 object-cover rounded-md"
                    />
                  ) : (
                    <div className="mt-2 h-24 flex items-center justify-center text-gray-400">
                      No image provided
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-left font-medium">
                Website URL
              </label>
              <input
                type="text"
                value={selectedStore.websiteURL || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Store Contact Number
              </label>
              <input
                type="text"
                value={selectedStore.storeContactNumber || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-left">
                Store Email
              </label>
              <input
                type="email"
                value={selectedStore.storeEmail || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            {/* Stripe Onboarding Section */}
            {selectedStore.stripeOnboardingStatus === "incomplete" &&
              selectedStore.onboardingUrl && (
                <div className="w-full bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <MdPendingActions className="h-6 w-6 text-yellow-400" />
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-yellow-700">
                        Your store's payment processing is not fully set up yet.
                        Please complete the Stripe onboarding process to start
                        accepting payments.
                      </p>
                      <div className="mt-4">
                        <a
                          href={selectedStore.onboardingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-700 font-medium"
                        >
                          Complete Stripe Onboarding
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <div className="flex-1 flex gap-2">
                <button
                  type="button"
                  className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-blue-600 hover:shadow-lg flex items-center justify-center space-x-2"
                >
                  <MdEdit />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-red-600 hover:shadow-lg flex items-center justify-center space-x-2"
                >
                  <MdDelete />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StoreDetails;

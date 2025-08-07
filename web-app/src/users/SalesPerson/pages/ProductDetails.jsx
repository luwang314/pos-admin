import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProductById,
  clearCurrentProduct,
} from "../../../store/productSlice";
import { toast } from "react-toastify";
import { FiArrowLeft, FiEdit2, FiTrash2, FiImage, FiX } from "react-icons/fi";
import { FaSpinner } from "react-icons/fa";

const ProductDetails = () => {
  const { productID } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentProduct, loading, error } = useSelector(
    (state) => state.product
  );
  const [isEditing, setIsEditing] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);

  useEffect(() => {
    if (productID) {
      dispatch(fetchProductById(productID));
    }

    return () => {
      dispatch(clearCurrentProduct());
    };
  }, [dispatch, productID]);

  const handleBack = () => {
    navigate("/salesPerson/manageProducts");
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
          <FiArrowLeft />
          <span>Back to Products</span>
        </button>
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">No Product Found!</strong>
          <span className="block sm:inline">
            Please select a product to view details.
          </span>
        </div>
        <button
          onClick={handleBack}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-blue-600 hover:shadow-lg flex items-center space-x-2"
        >
          <FiArrowLeft />
          <span>Back to Products</span>
        </button>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-3 md:px-4 lg:px-6 max-w-6xl mx-auto w-full">
      <div className="mb-4 sm:mb-6">
        <button
          onClick={handleBack}
          className="text-black hover:text-gray-400 transition-colors"
        >
          <FiArrowLeft className="text-2xl cursor-pointer" />
        </button>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <h2 className="text-lg sm:text-xl text-left font-semibold">
            {currentProduct.productName}
          </h2>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div>
              <label className="block text-left font-medium">Category</label>
              <input
                type="text"
                value={currentProduct.category || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Product Image
              </label>
              <div
                className="border p-3 rounded w-full text-center mt-1 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() =>
                  currentProduct.productImage && setShowImagePreview(true)
                }
              >
                {currentProduct.productImage ? (
                  <img
                    src={currentProduct.productImage}
                    alt="Product"
                    className="mt-2 w-full h-48 object-cover rounded-md"
                  />
                ) : (
                  <div className="mt-2 h-48 flex items-center justify-center text-gray-400">
                    <FiImage className="text-4xl" />
                    <span className="ml-2">No image provided</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Description
              </label>
              <textarea
                value={currentProduct.description || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed h-32"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm text-left font-medium">
                Quantity
              </label>
              <input
                type="text"
                value={currentProduct.quantity || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Buying Price
              </label>
              <input
                type="text"
                value={`Nu. ${
                  currentProduct.buyingPrice?.toLocaleString() || "0"
                }`}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Selling Price
              </label>
              <input
                type="text"
                value={`Nu. ${
                  currentProduct.sellingPrice?.toLocaleString() || "0"
                }`}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Measurement
              </label>
              <input
                type="text"
                value={currentProduct.measurement || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm text-left font-medium">
                Stock Date
              </label>
              <input
                type="text"
                value={
                  currentProduct.Stock?.createdAt
                    ? new Date(
                        currentProduct.Stock.createdAt
                      ).toLocaleDateString()
                    : "Not provided"
                }
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </form>

        {/* Custom Attributes Section */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <h2 className="text-lg sm:text-xl text-left font-semibold mb-6">
            Custom Attributes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {currentProduct.CustomAttributes?.length > 0 ? (
              currentProduct.CustomAttributes.map((attr) => (
                <div key={attr.attributeName} className="space-y-2">
                  <label className="block text-sm text-left font-medium">
                    {attr.attributeName}
                  </label>
                  <input
                    type="text"
                    value={attr.attributeValue || "Not provided"}
                    disabled
                    className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-6 text-gray-500">
                No custom attributes available
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8 pt-8 border-t border-gray-200">
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-blue-600 hover:shadow-lg flex items-center justify-center space-x-2"
          >
            <FiEdit2 />
            <span>Edit Product</span>
          </button>

          <button
            onClick={() => {
              toast.error("Delete functionality not implemented yet");
            }}
            className="bg-red-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-red-600 hover:shadow-lg flex items-center justify-center space-x-2"
          >
            <FiTrash2 />
            <span>Delete Product</span>
          </button>
        </div>
      </div>

      {/* Image Preview Modal */}
      {showImagePreview && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl w-full">
            <button
              onClick={() => setShowImagePreview(false)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 cursor-pointer"
            >
              <FiX className="text-2xl" />
            </button>
            <img
              src={currentProduct.productImage}
              alt="Product Preview"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;

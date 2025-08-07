import { useState } from "react";
import { FiX } from "react-icons/fi";
import { FaSpinner } from "react-icons/fa";

const AddStockModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    productsTotal: "",
    importTax: "",
    transportationCost: "",
    miscelleneousExpense: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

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

  const validateForm = () => {
    const newErrors = {};
    if (!formData.productsTotal)
      newErrors.productsTotal = "Products total is required";
    if (!formData.importTax) newErrors.importTax = "Import tax is required";
    if (!formData.transportationCost)
      newErrors.transportationCost = "Transportation cost is required";
    if (!formData.miscelleneousExpense)
      newErrors.miscelleneousExpense = "Miscellaneous expense is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await onSubmit({
        productsTotal: formData.productsTotal,
        importTax: formData.importTax,
        transportationCost: formData.transportationCost,
        miscelleneousExpense: formData.miscelleneousExpense,
      });
      setFormData({
        productsTotal: "",
        importTax: "",
        transportationCost: "",
        miscelleneousExpense: "",
      });
      setErrors({});
    } catch (error) {
      console.error("Error adding stock:", error);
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
        <h2 className="text-lg text-left font-semibold mb-4">Add New Stock</h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6"
        >
          <div>
            <label className="block text-left font-medium">
              Products Total
            </label>
            <input
              type="number"
              name="productsTotal"
              value={formData.productsTotal}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              placeholder="Enter products total amount"
              disabled={isLoading}
            />
            {errors.productsTotal && (
              <p className="text-red-500 text-xs text-left">
                {errors.productsTotal}
              </p>
            )}

            <label className="block text-left font-medium mt-3">
              Import Tax
            </label>
            <input
              type="number"
              name="importTax"
              value={formData.importTax}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              placeholder="Enter import tax amount"
              disabled={isLoading}
            />
            {errors.importTax && (
              <p className="text-red-500 text-xs text-left">
                {errors.importTax}
              </p>
            )}
          </div>

          <div>
            <label className="block text-left font-medium">
              Transportation Cost
            </label>
            <input
              type="number"
              name="transportationCost"
              value={formData.transportationCost}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              placeholder="Enter transportation cost"
              disabled={isLoading}
            />
            {errors.transportationCost && (
              <p className="text-red-500 text-xs text-left">
                {errors.transportationCost}
              </p>
            )}

            <label className="block text-left font-medium mt-3">
              Miscellaneous Expense
            </label>
            <input
              type="number"
              name="miscelleneousExpense"
              value={formData.miscelleneousExpense}
              onChange={handleChange}
              className="w-full border p-2 rounded mt-1"
              placeholder="Enter miscellaneous expense"
              disabled={isLoading}
            />
            {errors.miscelleneousExpense && (
              <p className="text-red-500 text-xs text-left">
                {errors.miscelleneousExpense}
              </p>
            )}
          </div>

          <div className="col-span-1 sm:col-span-2 flex justify-center gap-4 sm:gap-7 mt-4">
            <button
              type="button"
              className="bg-red-500 text-white px-4 sm:px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-red-600 hover:shadow-lg"
              onClick={() => {
                onClose();
                setFormData({
                  productsTotal: "",
                  importTax: "",
                  transportationCost: "",
                  miscelleneousExpense: "",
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
        </form>
      </div>
    </div>
  );
};

export default AddStockModal;

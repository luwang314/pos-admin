import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { salesPersonApi } from "../../../../utils/api";
import { toast } from "react-toastify";
import { FaSave, FaEdit, FaTrash } from "react-icons/fa";
import { MdArrowBack, MdCheckCircle, MdCancel, MdPerson } from "react-icons/md";
import { format } from "date-fns";

const SalesPersonDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [salesPerson, setSalesPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    const fetchSalesPersonDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await salesPersonApi.getSalesPersonById(id);
        setSalesPerson(response);
        setOriginalData(response);
      } catch (err) {
        setError("Failed to fetch salesperson details");
        toast.error(
          "Failed to load salesperson details. Please try again later."
        );
        console.error("Error fetching salesperson details:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchSalesPersonDetails();
    }
  }, [id]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleDelete = () => {
    // Implement delete logic here
  };

  const handleToggleStatus = async () => {
    try {
      setIsToggling(true);
      // Default to enabled if isEnabled is undefined
      const currentStatus =
        salesPerson.isEnabled !== undefined ? salesPerson.isEnabled : true;
      const newStatus = !currentStatus;

      await salesPersonApi.toggleSalesPersonStatus(id, newStatus);

      setSalesPerson((prev) => ({
        ...prev,
        isEnabled: newStatus,
      }));

      setOriginalData((prev) => ({
        ...prev,
        isEnabled: newStatus,
      }));

      toast.success(
        `Salesperson ${newStatus ? "enabled" : "disabled"} successfully`
      );
    } catch (error) {
      console.error("Error toggling salesperson status:", error);
      toast.error("Failed to update salesperson status");
    } finally {
      setIsToggling(false);
    }
  };

  const handleInputChange = (field, value) => {
    setSalesPerson((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Check if the new value is different from the original
    const hasChanged = originalData && originalData[field] !== value;
    setHasChanges(hasChanged);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Revert changes when exiting edit mode without saving
      setSalesPerson(originalData);
      setHasChanges(false);
    }
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const updateData = {
        salary: salesPerson.salary,
        commission: salesPerson.commission,
        shiftTimeStart: salesPerson.shiftTimeStart,
        shiftTimeEnd: salesPerson.shiftTimeEnd,
      };

      const response = await salesPersonApi.updateSalesPersonDetails(
        id,
        updateData
      );
      setSalesPerson(response.salesPerson);
      setOriginalData(response.salesPerson);
      setIsEditing(false);
      setHasChanges(false);
      toast.success("Salesperson details updated successfully");
    } catch (error) {
      console.error("Error updating salesperson:", error);
      toast.error(
        error.response?.data?.error || "Failed to update salesperson details"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-600"></div>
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
          <span>Back</span>
        </button>
      </div>
    );
  }

  if (!salesPerson) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded relative mb-4">
          <strong className="font-bold">No Salesperson Found!</strong>
          <span className="block sm:inline">
            Please select a valid salesperson.
          </span>
        </div>
        <button
          onClick={handleBack}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg cursor-pointer transition duration-300 hover:bg-blue-600 hover:shadow-lg flex items-center space-x-2"
        >
          <MdArrowBack />
          <span>Back</span>
        </button>
      </div>
    );
  }

  return (
    <div className="p-2 mt-2">
      <div className="mb-2">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-800 cursor-pointer"
        >
          <MdArrowBack className="mr-1" />
          Back
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <div
              className="border-2 border-gray-200 p-1 rounded-lg w-20 h-20 text-center cursor-pointer hover:border-blue-500 transition-colors shadow-sm"
              onClick={() =>
                salesPerson.profileImage && setShowImagePreview(true)
              }
            >
              {salesPerson.profileImage ? (
                <img
                  src={salesPerson.profileImage || "/placeholder.svg"}
                  alt="Profile"
                  className="w-full h-full object-cover rounded-md cursor-pointer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-md cursor-pointer">
                  <MdPerson className="text-4xl" />
                </div>
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                {salesPerson.fullName}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer ${
                    (
                      salesPerson.isEnabled !== undefined
                        ? salesPerson.isEnabled
                        : true
                    )
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {(
                    salesPerson.isEnabled !== undefined
                      ? salesPerson.isEnabled
                      : true
                  ) ? (
                    <span className="flex items-center gap-1">
                      <MdCheckCircle className="text-green-600" />
                      Enabled
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <MdCancel className="text-red-600" />
                      Disabled
                    </span>
                  )}
                </span>

                {/* Toggle Button */}
                <button
                  onClick={handleToggleStatus}
                  disabled={isToggling}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                    (
                      salesPerson.isEnabled !== undefined
                        ? salesPerson.isEnabled
                        : true
                    )
                      ? "bg-red-100 text-red-800 hover:bg-red-200"
                      : "bg-green-100 text-green-800 hover:bg-green-200"
                  } ${isToggling ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  {isToggling ? (
                    <span className="flex items-center gap-1">
                      <div className="animate-spin rounded-full h-3 w-3 border border-current border-t-transparent"></div>
                      Updating...
                    </span>
                  ) : (
                      salesPerson.isEnabled !== undefined
                        ? salesPerson.isEnabled
                        : true
                    ) ? (
                    "Disable"
                  ) : (
                    "Enable"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <div>
              <label className="block text-left font-medium">Full Name</label>
              <input
                type="text"
                value={salesPerson.fullName || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-left font-medium">Email</label>
              <input
                type="email"
                value={salesPerson.email || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-left font-medium">
                Contact Number
              </label>
              <input
                type="tel"
                value={salesPerson.contactNumber || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label className="block text-left font-medium">Salary</label>
                {isEditing && (
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Editable
                  </span>
                )}
              </div>
              <input
                type="number"
                value={salesPerson.salary || ""}
                onChange={(e) => handleInputChange("salary", e.target.value)}
                disabled={!isEditing}
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <label className="block text-left font-medium">Store Name</label>
              <input
                type="text"
                value={salesPerson.store?.storeName || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-left font-medium">Store Type</label>
              <input
                type="text"
                value={salesPerson.store?.storeType || "Not provided"}
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label className="block text-left font-medium">
                  Commission (%)
                </label>
                {isEditing && (
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Editable
                  </span>
                )}
              </div>
              <input
                type="number"
                value={salesPerson.commission || ""}
                onChange={(e) =>
                  handleInputChange("commission", e.target.value)
                }
                disabled={!isEditing}
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <div className="flex justify-between items-center">
                <label className="block text-left font-medium">
                  Shift Time
                </label>
                {isEditing && (
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Editable
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <input
                  type="time"
                  value={salesPerson.shiftTimeStart || ""}
                  onChange={(e) =>
                    handleInputChange("shiftTimeStart", e.target.value)
                  }
                  disabled={!isEditing}
                  className="w-full border p-2 rounded disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                <input
                  type="time"
                  value={salesPerson.shiftTimeEnd || ""}
                  onChange={(e) =>
                    handleInputChange("shiftTimeEnd", e.target.value)
                  }
                  disabled={!isEditing}
                  className="w-full border p-2 rounded disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-left font-medium">
                Member Since
              </label>
              <input
                type="text"
                value={
                  salesPerson.createdAt
                    ? format(new Date(salesPerson.createdAt), "MMMM d, yyyy")
                    : "Not provided"
                }
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-left font-medium">
                Last Updated
              </label>
              <input
                type="text"
                value={
                  salesPerson.updatedAt
                    ? format(new Date(salesPerson.updatedAt), "MMMM d, yyyy")
                    : "Not provided"
                }
                disabled
                className="w-full border p-2 rounded mt-1 disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button
            onClick={() => (isEditing ? handleSave() : handleEditToggle())}
            disabled={isEditing && !hasChanges}
            className={`flex items-center gap-1 px-4 py-2 rounded ${
              isEditing
                ? hasChanges
                  ? "bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
            }`}
          >
            {isEditing ? (
              <>
                <FaSave />
                Save
              </>
            ) : (
              <>
                <FaEdit />
                Edit
              </>
            )}
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
          >
            <FaTrash />
            Delete
          </button>
        </div>
      </div>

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
                src={salesPerson.profileImage || "/placeholder.svg"}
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

export default SalesPersonDetail;

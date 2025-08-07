import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const BusinessDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBusinessDetails = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        // Fetch business details with populated owner data
        const response = await axios.get(
          `http://localhost:8082/api/users/businessOwner/getStore/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setData(response.data);
        // console.log(response.data)
      } catch (error) {
        console.error("Error fetching details:", error);
        setError(
          error.response?.data?.error || "Failed to load business details"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBusinessDetails();
  }, [id]);

  const handleToggleStatus = async (enable) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.patch(
        `http://localhost:8082/api/users/businessOwner/updateStatus/${id}`,
        { isAuthorized: enable },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Update local state
      setData((prev) => ({
        ...prev,
        store: {
          ...prev.store,
          isAuthorized: enable,
        },
      }));
    } catch (error) {
      console.error("Error updating status:", error);
      setError("Failed to update business status");
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-8">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-2">Loading business details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">{error}</div>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          ←
        </button>
      </div>
    );
  }

  const cleanImageUrl = (url) => {
    if (url && url.startsWith("undefined/")) {
      return url.substring("undefined/".length);
    }
    return url;
  };

  const licenseImageSrc = cleanImageUrl(data.store.licenseImage);
  const businessLogoSrc = cleanImageUrl(data.store.logo);
  const cidFrontImageSrc = cleanImageUrl(data.businessOwner.cidFrontImage);
  const cidBackImageSrc = cleanImageUrl(data.businessOwner.cidBackImage);

  if (!data) {
    return (
      <div className="p-6">
        <div className="bg-yellow-100 text-yellow-700 p-4 rounded-lg">
          Business details not found
        </div>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          ←
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          ← Back to list
        </button>

        <h1 className="text-2xl font-bold mb-6">Business Details</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Business Information Section */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold border-b pb-2">
              Business Description
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Business Name</h3>
                <p className="text-gray-600">{data.store.storeName}</p>
              </div>

              <div>
                <h3 className="font-medium">Business Type</h3>
                <p className="text-gray-600">{data.store.storeType}</p>
              </div>

              <div>
                <h3 className="font-medium">License Number</h3>
                <p className="text-gray-600">{data.store.licenseNumber}</p>
              </div>

              <div>
                <h3 className="font-medium">Business Number</h3>
                <p className="text-gray-600">{data.store.storeContactNumber}</p>
              </div>

              <div>
                <h3 className="font-medium">Business Email</h3>
                <p className="text-gray-600">{data.store.storeEmail}</p>
              </div>

              {data.store.websiteURL && (
                <div>
                  <h3 className="font-medium">Website URL</h3>
                  <a
                    href={data.store.websiteURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {data.store.websiteURL}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Owner Information Section */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold border-b pb-2">
              Owner Description
            </h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Name</h3>
                <p className="text-gray-600">{data.businessOwner.fullName}</p>
              </div>

              <div>
                <h3 className="font-medium">Phone Number</h3>
                <p className="text-gray-600">
                  {data.businessOwner.contactNumber}
                </p>
              </div>

              <div>
                <h3 className="font-medium">Email</h3>
                <p className="text-gray-600">{data.businessOwner.email}</p>
              </div>

              <div>
                <h3 className="font-medium">CID</h3>
                <p className="text-gray-600">{data.businessOwner.cidNumber}</p>
              </div>

              <div>
                <h3 className="font-medium">Verification Status</h3>
                <p className="text-gray-600">
                  {data.businessOwner.isVerified ? "Verified" : "Pending"}
                </p>
              </div>

              <div>
                <h3 className="font-medium">Stores Owned</h3>
                <div className="mt-1 space-y-1">
                  {data.businessOwner.storesOwned.map((store) => (
                    <div key={store.storeID} className="flex items-center">
                      <span className="inline-block w-2 h-2 rounded-full bg-gray-400 mr-2"></span>
                      <span>{store.storeName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Images Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="font-medium mb-2">License Image</h3>
            {data.store.licenseImage ? (
              <img
                src={licenseImageSrc}
                alt="License"
                className="w-full h-64 object-contain border rounded-lg"
              />
            ) : (
              <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">
                  No license image available
                </span>
              </div>
            )}
          </div>

          <div>
            <h3 className="font-medium mb-2">Business Logo</h3>
            {data.store.logo ? (
              <img
                src={businessLogoSrc}
                alt="Business Logo"
                className="w-full h-64 object-contain border rounded-lg"
              />
            ) : (
              <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">No logo available</span>
              </div>
            )}
          </div>

          <div>
            <h3 className="font-medium mb-2">CID Verification</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm text-gray-500 mb-1">Front</h4>
                {data.businessOwner.cidFrontImage ? (
                  <img
                    // src={data.businessOwner.cidFrontImage}
                    src={cidFrontImageSrc}
                    alt="CID Front"
                    className="w-full h-32 object-contain border rounded-lg"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500 text-sm">No image</span>
                  </div>
                )}
              </div>
              <div>
                <h4 className="text-sm text-gray-500 mb-1">Back</h4>
                {data.businessOwner.cidBackImage ? (
                  <img
                    // src={data.businessOwner.cidBackImage}
                    src={cidBackImageSrc}
                    alt="CID Back"
                    className="w-full h-32 object-contain border rounded-lg"
                  />
                ) : (
                  <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500 text-sm">No image</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enable/Disable Section */}
        <div className="mt-8 pt-4 border-t flex justify-end space-x-4">
          {data.store.isAuthorized ? (
            <button
              onClick={() => handleToggleStatus(false)}
              className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Disable
            </button>
          ) : (
            <button
              onClick={() => handleToggleStatus(true)}
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Enable
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BusinessDetails;

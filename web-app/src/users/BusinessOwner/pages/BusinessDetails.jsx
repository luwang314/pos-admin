// mock data
import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import logo from "../../../assets/client.png";
import logo1 from "../../../assets/client.png";

const BusinessDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock data (replace with your actual data fetching)
  const businessData = {
    1: {
      name: "JN Co.",
      type: "Retail",
      license: "4678789456",
      location: "Thimphu",
      number: "87874",
      email: "JNCo@gmail.com",
      website: "jnco.com",
      licenseImage: logo,
      businessLogo: logo1,
      ownerName: "Jigme Namgyel",
      ownerPhone: "17777778",
      ownerEmail: "jigmenamgyel1@gmail.com",
      ownerCID: "11547852483",
    },
  };

  const business = businessData[id];

  if (!business) {
    return (
      <div className="flex justify-center items-center h-screen">
        Business not found :(
      </div>
    );
  }

  const handleBackClick = () => {
    navigate("/businessOwner/manageBusiness");
  };

  return (
    <div className="p- md:p-2">
      <button
        onClick={handleBackClick}
        className="mb-6 text-black-500 hover:text-black-700 flex items-center"
      >
        <FaArrowLeft className="mr-2" />
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Business Description */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-6">Business Description</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Business Name
            </label>
            <input
              type="text"
              value={business.name}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              License Number
            </label>
            <input
              type="text"
              value={business.license}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Images
            </label>
            <div className="flex space-x-6">
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  License Image
                </label>
                <img
                  src={business.licenseImage}
                  alt="License"
                  className="mt-1 w-32 h-20 object-cover rounded-md"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700 mb-1">
                  Business Logo
                </label>
                <img
                  src={business.businessLogo}
                  alt="Logo"
                  className="mt-1 w-32 h-20 object-cover rounded-md"
                />
              </div>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              value={business.location}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Business Number
            </label>
            <input
              type="text"
              value={business.number}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Business Email
            </label>
            <input
              type="email"
              value={business.email}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Website URL (optional)
            </label>
            <input
              type="url"
              value={business.website}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
        </div>

        {/* Owner Description */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-6">Owner Description</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              value={business.ownerName}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={business.ownerPhone}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={business.ownerEmail}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CID
            </label>
            <input
              type="text"
              value={business.ownerCID}
              readOnly
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 py-2 px-3"
            />
          </div>
          <div className="flex justify-center mt-6 space-x-6">
            <button className="bg-green-500 hover:bg-green-700 text-black py-2 px-4 rounded">
              Enable
            </button>
            <button className="bg-red-500 hover:bg-red-700 text-black py-2 px-4 rounded">
              Disable
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessDetails;

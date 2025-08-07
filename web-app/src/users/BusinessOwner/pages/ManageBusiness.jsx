import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import logo1 from "../../../assets/client.png";
import logo2 from "../../../assets/client.png";
import logo3 from "../../../assets/client.png";
import logo4 from "../../../assets/client.png";

const ManageBusiness = () => {
  const [businesses, setBusinesses] = useState([
    { id: 1, logo: logo1, name: 'JN Co.', enabled: true },
    { id: 2, logo: logo2, name: 'JN Call', enabled: false },
    { id: 3, logo: logo3, name: 'JN Airlines', enabled: false },
    { id: 4, logo: logo4, name: 'JN Infocom', enabled: true },
  ]);

  const toggleEnabled = (id) => {
    setBusinesses(businesses.map(business => 
      business.id === id ? { ...business, enabled: !business.enabled } : business
    ));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Business Management</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b text-left">Logo</th>
              <th className="py-2 px-4 border-b text-left">Business</th>
              <th className="py-2 px-4 border-b text-left">Enabled</th>
              <th className="py-2 px-4 border-b text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {businesses.map(business => (
              <tr key={business.id}>
                <td className="py-2 px-4 border-b align-middle">
                  <img src={business.logo} alt={`${business.name} Logo`} className="w-10 h-10 rounded-full" />
                </td>
                <td className="py-2 px-4 border-b align-middle">{business.name}</td>
                <td className="py-2 px-4 border-b align-middle">
                  <input
                    type="checkbox"
                    checked={business.enabled}
                    onChange={() => toggleEnabled(business.id)}
                  />
                </td>
                <td className="py-2 px-4 border-b align-middle">
                  <Link to={`/businessOwner/business/${business.id}`} className="text-black-500 hover:text-black-700 hover:underline underline-offset-2">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageBusiness;

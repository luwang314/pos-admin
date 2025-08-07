import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const RegisteredBusiness = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    totalStores: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStores = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken"); // Changed from 'token' to 'authToken'

        if (!token) {
          throw new Error("No authentication token found");
        }

        const response = await axios.get(
          "http://localhost:8082/api/store/getStores",
          {
            params: {
              page: pagination.page,
              limit: pagination.limit,
              search: searchTerm,
            },
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const formattedStores = response.data.stores.map((store) => ({
          id: store.storeID,
          name: store.storeName,
          logo: store.logo
            ? `${store.logo}`
            : `https://as1.ftcdn.net/v2/jpg/03/45/05/92/1000_F_345059232_CPieT8RIWOUk4JqBkkWkIETYAkmz2b75.jpg`,
          enabled: store.isAuthorized,
        }));

        setStores(formattedStores);
        setPagination({
          ...pagination,
          totalPages: response.data.totalPages,
          totalStores: response.data.totalStores,
        });
      } catch (error) {
        console.error("Error fetching stores:", error);
        if (error.response?.status === 401) {
          // Clear invalid token and redirect
          localStorage.removeItem("authToken");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, [pagination.page, searchTerm]);

  const handlePageChange = (newPage) => {
    setPagination({ ...pagination, page: newPage });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to page 1 when searching
  };

  return (
    <div className="p-6 bg-gray-100 flex-1">
      <div className="bg-white p-4 rounded-md shadow-md">
        <div className="flex justify-between items-center pb-4 border-b">
          <h3 className="text-lg font-semibold">Registered Stores</h3>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Search stores..."
              className="px-3 py-1 border rounded"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              type="submit"
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <p className="text-gray-600 text-center mt-4">Loading...</p>
        ) : stores.length === 0 ? (
          <p className="text-gray-600 text-center mt-4">
            No stores registered yet
          </p>
        ) : (
          <>
            <table className="w-full mt-4 border-collapse">
              <thead>
                <tr className="bg-gray-200">
                  <th className="p-2 text-left">Logo</th>
                  <th className="p-2 text-left">Store</th>
                  <th className="p-2 text-center">Authorized</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr
                    key={store.id}
                    className="border-b cursor-pointer hover:bg-gray-100"
                    onClick={() =>
                      navigate(`/superAdmin/registeredBusiness/${store.id}`)
                    }
                  >
                    <td className="p-2">
                      <img
                        src={store.logo}
                        alt={store.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                    </td>
                    <td className="p-2">{store.name}</td>
                    <td className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={store.enabled}
                        readOnly
                        className="h-4 w-4"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination controls */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RegisteredBusiness;
``;

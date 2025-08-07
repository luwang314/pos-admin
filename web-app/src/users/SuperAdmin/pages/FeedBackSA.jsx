import { useState, useEffect } from "react";
import axios from "axios";
import { Trash2, Search, Filter } from "lucide-react";
import { useSelector } from "react-redux";

const FeedBackSA = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [businessFilter, setBusinessFilter] = useState("");
  const [businesses, setBusinesses] = useState([]);

  // const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          "http://localhost:8082/api/feedback/",
          {
            headers: {
              Authorization: `Bearer ${token}`, // Ensure token is sent
            },
          }
        );
        setFeedbacks(response.data.data);

        // Extract and set unique businesses for filtering
        const uniqueBusinesses = [
          ...new Set(response.data.data.map((f) => f.business)),
        ];
        setBusinesses(uniqueBusinesses);
      } catch (error) {
        setError("Failed to fetch feedbacks.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, []);

  // Handle deleting feedback
  const handleDelete = async (id) => {
    setDeleteId(id);
    try {
      await axios.delete(`http://localhost:8082/api/feedback/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`, // Ensure token is sent
        },
      });
      setFeedbacks((prevFeedbacks) =>
        prevFeedbacks.filter((feedback) => feedback.id !== id)
      );
    } catch (error) {
      console.error("Error deleting feedback:", error);
      setError("Failed to delete feedback.");
    } finally {
      setDeleteId(null);
    }
  };

  // Filter feedbacks based on search term and business filter
  const filteredFeedbacks = feedbacks.filter((feedback) => {
    const matchesSearch =
      searchTerm === "" ||
      feedback.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feedback.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feedback.business.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBusiness =
      businessFilter === "" || feedback.business === businessFilter;

    return matchesSearch && matchesBusiness;
  });

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-8">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-2">Loading feedback...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Business Owner Feedback</h2>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            placeholder="Search by name, business or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="w-full md:w-64">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Filter className="h-5 w-5 text-gray-400" />
            </div>
            <select
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 appearance-none"
              value={businessFilter}
              onChange={(e) => setBusinessFilter(e.target.value)}
            >
              <option value="">All Businesses</option>
              {businesses.map((business, index) => (
                <option key={index} value={business}>
                  {business}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredFeedbacks.length === 0 ? (
        <div className="text-center py-8 text-gray-500 border rounded-lg">
          {searchTerm || businessFilter
            ? "No feedback matches your search criteria."
            : "No feedback available in the system."}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredFeedbacks.map((feedback) => (
            <div
              key={feedback.id}
              className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-lg">{feedback.name}</h4>
                  <p className="text-gray-600 text-sm">{feedback.business}</p>
                </div>
                <button
                  onClick={() => handleDelete(feedback.id)}
                  disabled={deleteId === feedback.id}
                  className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50"
                  title="Delete feedback"
                >
                  {deleteId === feedback.id ? (
                    <span className="text-sm">Deleting...</span>
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{feedback.message}</p>
              </div>
              <div className="mt-3 flex justify-between items-center text-xs text-gray-500">
                <p>ID: {String(feedback.id).substring(0, 8)}...</p>
                <p>{new Date(feedback.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedBackSA;

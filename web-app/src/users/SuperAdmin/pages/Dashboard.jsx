import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalAuthorizedStores: 0,
    totalPendingStores: 0,
    // totalPendingBusiness: 0,
    totalBusinessOwner: 0,
    feedbackCount: 0,
  }); // Default values set to 0
  const [chartData, setChartData] = useState([]);
  const [selectedRange, setSelectedRange] = useState("yearly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem("authtoken");

        // Make parallel API calls
        const [storeStats, ownerStats, feedbackStats] = await Promise.all([
          axios.get("http://localhost:8082/api/store/stats", {
            headers: {
              Authorization: `Bearer ${"token"}`,
              "Content-Type": "application/json",
            },
          }),
          axios.get("http://localhost:8082/api/users/businessOwner/stats", {
            headers: {
              Authorization: `Bearer ${"token"}`,
              "Content-Type": "application/json",
            },
          }),
          axios.get(
            "http://localhost:8082/api/users/superadmin/feedback/count",
            {
              headers: {
                Authorization: `Bearer ${"token"}`,
                "Content-Type": "application/json",
              },
            }
          ),
        ]);

        setStats({
          totalAuthorizedStores: storeStats.data.totalAuthorizedStores || 0,
          totalPendingStores: storeStats.data.totalPendingStores || 0,
          totalBusinessOwner: ownerStats.data.totalAuthorizedBusinessOwner || 0,
          // totalPendingBusiness: ownerStats.data.totalPendingBusiness || 0,
          feedbackCount: feedbackStats.data.count || 0,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
        setError("Failed to load dashboard statistics");
      } finally {
        setLoading(false);
      }
    };

    fetchAllStats();
  }, []);

  return (
    <div className="p-6">
      {/* Dropdown */}
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-xl font-bold">Dashboard Overview</h2>
        {/* <select
          className="border p-2 rounded"
          value={selectedRange}
          onChange={(e) => setSelectedRange(e.target.value)}
        >
          <option value="yearly">Yearly</option>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
        </select> */}
      </div>

      {/* Show Error Message */}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {/* Business Overview Boxes (Without Icons & Revenue) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Authorized Business */}
        <div className="border rounded-lg p-6 shadow bg-white text-center">
          <h3 className="text-2xl font-bold">
            {loading ? "Loading..." : stats.totalAuthorizedStores}
          </h3>
          <p className="text-sm text-gray-600">Total Authorized Business</p>
        </div>

        {/* Total Business Owners */}
        <div className="border rounded-lg p-6 shadow bg-white text-center">
          <h3 className="text-2xl font-bold">
            {loading ? "Loading..." : stats.totalBusinessOwner}
          </h3>
          <p className="text-sm text-gray-600">Total Business Owners</p>
        </div>

        {/* Total Pending Business */}
        <div className="border rounded-lg p-6 shadow bg-white text-center">
          <h3 className="text-2xl font-bold">
            {loading ? "Loading..." : stats.totalPendingStores}
          </h3>
          <p className="text-sm text-gray-600">Total Pending Business</p>
        </div>

        {/* Feedback Count */}
        <div className="border rounded-lg p-6 shadow bg-white text-center">
          <h3 className="text-2xl font-bold">{stats.feedbackCount}</h3>
          <p className="text-sm text-gray-600">Feedback</p>
        </div>
      </div>

      {/* Revenue Graph */}
      <div className="border rounded-lg p-4 shadow bg-white">
        <h2 className="text-center font-bold mb-4">Total Revenue Generated</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="2022" stroke="#FF9999" />
            <Line type="monotone" dataKey="2023" stroke="#9999FF" />
            <Line type="monotone" dataKey="2024" stroke="#66CCFF" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;

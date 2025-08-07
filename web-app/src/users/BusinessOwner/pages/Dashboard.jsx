import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { useSelector, useDispatch } from "react-redux";
import { fetchStores } from "../../../store/storeSlice";
import NoAuthorizedStore from "../components/NoAuthorizedStore";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { stores, loading } = useSelector((state) => state.store);
  const [stats, setStats] = useState({
    totalStores: 0,
    totalSalespersons: 0,
    totalExpenditure: 0,
    totalRevenue: 0,
  });
  const [chartData, setChartData] = useState([]);
  const [selectedRange, setSelectedRange] = useState("yearly");
  const [error, setError] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Fetch stores on mount and when authentication status changes
  useEffect(() => {
    if (isAuthenticated && user?.role === "businessOwner") {
      dispatch(fetchStores({ page: 1, limit: 10 }));
    }
  }, [dispatch, isAuthenticated, user?.role]);

  // Check if any store is authorized
  const hasAuthorizedStore = stores?.some((store) => store.isAuthorized);

  // Handle initial load and redirections
  useEffect(() => {
    if (!isAuthenticated || user?.role !== "businessOwner") {
      navigate("/");
      return;
    }

    if (!loading && isInitialLoad) {
      setIsInitialLoad(false);
    }
  }, [loading, isAuthenticated, user?.role, navigate, isInitialLoad]);

  // Fetch dashboard data when authorized store is available
  useEffect(() => {
    if (hasAuthorizedStore && !isInitialLoad) {
      fetchData(selectedRange);
    }
  }, [selectedRange, hasAuthorizedStore, isInitialLoad]);

  const fetchData = async (range) => {
    setError(null);
    try {
      const response = await axios.get(
        `http://localhost:5000/api/businessOwner/dashboard?range=${range}`
      );
      setStats(response.data.stats || stats);
      setChartData(response.data.chartData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to fetch dashboard data");
    }
  };

  if (loading && isInitialLoad) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Show NoAuthorizedStore component if no authorized store exists
  if (!hasAuthorizedStore && !loading) {
    return <NoAuthorizedStore />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">Dashboard</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Dashboard Overview</h2>
          <select
            className="border rounded-md px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedRange}
            onChange={(e) => setSelectedRange(e.target.value)}
          >
            <option value="yearly">Yearly</option>
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>

        {error && <p className="text-red-500 text-lg mb-4">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-3xl font-bold mb-2">{stats.totalStores}</h3>
            <p className="text-base text-gray-600">Total Stores</p>
          </div>

          <div className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-3xl font-bold mb-2">
              {stats.totalSalespersons}
            </h3>
            <p className="text-base text-gray-600">Total Salespersons</p>
          </div>

          <div className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-3xl font-bold mb-2">
              Nu. {stats.totalExpenditure}
            </h3>
            <p className="text-base text-gray-600">Total Expenditure</p>
          </div>

          <div className="bg-white border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-3xl font-bold mb-2">
              Nu. {stats.totalRevenue}
            </h3>
            <p className="text-base text-gray-600">Total Revenue</p>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-6">Revenue Overview</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" />
                <Line type="monotone" dataKey="expenditure" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

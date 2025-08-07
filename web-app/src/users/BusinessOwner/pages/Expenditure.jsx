import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const Expenditure = () => {
  const [chartData, setChartData] = useState([]);
  const [selectedBusiness, setSelectedBusiness] = useState("all");
  const [selectedTime, setSelectedTime] = useState("yearly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData(selectedBusiness, selectedTime);
  }, [selectedBusiness, selectedTime]);

  const fetchData = async (business, time) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `http://localhost:5000/api/dashboard?business=${business}&time=${time}`
      );
      setChartData(response.data.chartData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <select
          className="border p-2 rounded text-gray-500 italic"
          value={selectedBusiness}
          onChange={(e) => setSelectedBusiness(e.target.value)}
        >
          <option value="all">Business</option>
          <option value="JN Infocom">JN Infocom</option>
          <option value="JN Call">JN Call</option>
          <option value="JN Airlines">JN Airlines</option>
          <option value="JN Co.">JN Co.</option>
        </select>

        <select
          className="border p-2 rounded text-gray-500 italic"
          value={selectedTime}
          onChange={(e) => setSelectedTime(e.target.value)}
        >
          <option value="yearly">Time</option>
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>

      {/* Show Error Message */}
      {error && <p className="text-red-500 text-center">{error}</p>}

      {/* Chart Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { title: "Revenue Generated in 3 years", key: "revenue" },
          { title: "Cost of Goods Sold in 3 years", key: "cost" },
          { title: "Total Operating Cost in 3 years", key: "operatingCost" },
          { title: "Business Analytics in 3 years", key: "analytics" },
        ].map((chart, index) => (
          <div key={index} className="border rounded-lg p-4 shadow bg-white">
            <h2 className="text-center font-bold mb-4">{chart.title}</h2>
            <p className="text-sm text-gray-600 ml-2">Unit: Nu.</p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="2022" fill="#6666FF" />
                <Bar dataKey="2023" fill="#FF6666" />
                <Bar dataKey="2024" fill="#66CCFF" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Expenditure;

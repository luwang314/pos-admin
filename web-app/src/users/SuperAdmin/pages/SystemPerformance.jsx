import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import axios from "axios";
import "chart.js/auto"; // Import auto to enable required chart.js components

const SystemPerformance = () => {
  const [uptimeDowntimeData, setUptimeDowntimeData] = useState(null);
  const [apiPerformanceData, setApiPerformanceData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get("https://api.example.com/graphs");
      const { uptimeDowntime, apiPerformance } = response.data;

      setUptimeDowntimeData(formatChartData(uptimeDowntime));
      setApiPerformanceData(formatChartData(apiPerformance));
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatChartData = (rawData) => {
    return {
      labels: rawData.labels,
      datasets: rawData.datasets.map((dataset) => ({
        ...dataset,
        borderColor: dataset.borderColor || "#3b82f6",
        backgroundColor: dataset.backgroundColor || "rgba(59, 130, 246, 0.5)",
      })),
    };
  };

  if (loading) {
    return <p className="text-center text-blue-500">Loading...</p>;
  }

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-2xl p-4 shadow-md mb-6">
        <h2 className="text-lg font-bold text-center mb-2">
          System Uptime and Downtime
        </h2>
        {uptimeDowntimeData ? (
          <Line data={uptimeDowntimeData} />
        ) : (
          <p>No data available</p>
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-md">
        <h2 className="text-lg font-bold text-center mb-2">API Performance</h2>
        {apiPerformanceData ? (
          <Line data={apiPerformanceData} />
        ) : (
          <p>No data available</p>
        )}
      </div>
    </div>
  );
};

export default SystemPerformance;

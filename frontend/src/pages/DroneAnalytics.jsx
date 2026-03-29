import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import Plot from "react-plotly.js";

export default function DroneAnalytics() {
  const [drones, setDrones] = useState([]);
  const [selectedDroneId, setSelectedDroneId] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [dronesLoading, setDronesLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch drones on component mount
  useEffect(() => {
    const fetchDrones = async () => {
      try {
        setDronesLoading(true);
        const token = localStorage.getItem("token");

        const response = await api.get(
          "/api/drones",
          {
            params: { limit: 1000 },
          }
        );

        setDrones(response.data.data || []);
      } catch (err) {
        console.error("Error fetching drones:", err);
        setError(err.response?.data?.error || "Failed to fetch drones");
      } finally {
        setDronesLoading(false);
      }
    };

    fetchDrones();
  }, []);

  // Fetch analytics when drone is selected
  useEffect(() => {
    if (!selectedDroneId) {
      setAnalytics(null);
      return;
    }

    const fetchAnalytics = async () => {
      try {
        setAnalyticsLoading(true);
        setError(null);
        const token = localStorage.getItem("token");

        const response = await api.get(
          `/api/analytics/drone/${selectedDroneId}`
        );

        setAnalytics(response.data);
      } catch (err) {
        console.error("Error fetching analytics:", err);
        setError(err.response?.data?.error || "Failed to fetch analytics");
        setAnalytics(null);
      } finally {
        setAnalyticsLoading(false);
      }
    };

    fetchAnalytics();
  }, [selectedDroneId]);

  const selectedDrone = drones.find((d) => d.id === parseInt(selectedDroneId));

  // Prepare pie chart data: crashes vs normal flights
  const getPieChartData = () => {
    if (!analytics) return [];
    const normalFlights = analytics.total_flights - analytics.crashes;
    return [
      { name: "Normal Flights", value: normalFlights },
      { name: "Crashes", value: analytics.crashes },
    ];
  };

  // Prepare line chart data: battery usage
  const getLineChartData = () => {
    if (!analytics) return [];
    return [
      {
        name: "Battery Usage",
        value: analytics.battery_avg_usage,
      },
    ];
  };

  const pieChartData = getPieChartData();
  const lineChartData = getLineChartData();
  const COLORS = ["#10b981", "#ef4444"];

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-gray-100 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Drone Analytics</h1>
        <p className="text-gray-400 mt-1">
          Detailed performance and flight metrics for your fleet
        </p>
      </div>

      {/* Drone Selector */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Select a Drone
        </label>
        <select
          value={selectedDroneId}
          onChange={(e) => setSelectedDroneId(e.target.value)}
          disabled={dronesLoading}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-100 disabled:opacity-50 cursor-pointer"
        >
          <option value="">
            {dronesLoading ? "Loading drones..." : "Choose a drone"}
          </option>
          {drones.map((drone) => (
            <option key={drone.id} value={drone.id}>
              {drone.uid} - {drone.model_name}
            </option>
          ))}
        </select>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900 border border-red-700 p-4 rounded-lg text-red-200">
          {error}
        </div>
      )}

      {/* Selected Drone Info */}
      {selectedDrone && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="grid md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-400">UID</p>
              <p className="text-gray-100 font-mono text-lg font-semibold">
                {selectedDrone.uid}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Model</p>
              <p className="text-gray-100 text-lg font-semibold">
                {selectedDrone.model_name}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Compliance Status</p>
              <span
                className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${selectedDrone.compliance_status === "verified"
                  ? "bg-green-900 text-green-200"
                  : selectedDrone.compliance_status === "pending"
                    ? "bg-yellow-900 text-yellow-200"
                    : "bg-red-900 text-red-200"
                  }`}
              >
                {selectedDrone.compliance_status}
              </span>
            </div>
            <div>
              <p className="text-gray-400">Pilot</p>
              <p className="text-gray-100 text-lg font-semibold">
                {selectedDrone.pilot_name || "—"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {analyticsLoading && selectedDroneId && (
        <div className="text-center py-12 text-gray-400">
          Loading analytics...
        </div>
      )}

      {/* Analytics Content */}
      {!analyticsLoading && analytics && (
        <>
          {/* Stat Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* Total Flights */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <p className="text-gray-400 text-sm font-medium mb-2">
                Total Flights
              </p>
              <p className="text-4xl font-bold text-blue-400">
                {analytics.total_flights}
              </p>
            </div>

            {/* Total Distance */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <p className="text-gray-400 text-sm font-medium mb-2">
                Total Distance
              </p>
              <p className="text-4xl font-bold text-green-400">
                {(analytics.total_distance / 1000).toFixed(2)} km
              </p>
            </div>

            {/* Avg Altitude */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <p className="text-gray-400 text-sm font-medium mb-2">
                Avg Altitude
              </p>
              <p className="text-4xl font-bold text-purple-400">
                {analytics.avg_altitude.toFixed(2)} m
              </p>
            </div>

            {/* Avg Speed */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <p className="text-gray-400 text-sm font-medium mb-2">
                Avg Speed
              </p>
              <p className="text-4xl font-bold text-indigo-400">
                {(analytics.avg_speed * 3.6).toFixed(2)} km/h
              </p>
            </div>

            {/* Crashes */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <p className="text-gray-400 text-sm font-medium mb-2">Crashes</p>
              <p
                className={`text-4xl font-bold ${analytics.crashes > 0 ? "text-red-400" : "text-green-400"
                  }`}
              >
                {analytics.crashes}
              </p>
            </div>

            {/* Geofence Breaches */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <p className="text-gray-400 text-sm font-medium mb-2">
                Geofence Breaches
              </p>
              <p
                className={`text-4xl font-bold ${analytics.geofence_breaches > 0
                  ? "text-orange-400"
                  : "text-green-400"
                  }`}
              >
                {analytics.geofence_breaches}
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Pie Chart: Crashes vs Normal */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4">
                Flight Distribution
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Line Chart: Battery Usage */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4">
                Average Battery Usage
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                  <XAxis stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #4b5563",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#fbbf24"
                    isAnimationActive={false}
                    name="Battery Usage (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 3D Chart: Position (from to Dest Path) */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 relative group overflow-hidden">
              <h3 className="text-lg font-semibold text-gray-100 mb-4 z-10 relative">
                POS (Path from Source to Destination)
              </h3>

              <div className="w-full h-[300px] z-10 relative">
                {(() => {
                  const hasCrashed = analytics.crashes > 0;

                  // Complete planned path
                  const plannedX = [0, 10, 20, 30, 40, 50];
                  const plannedY = [0, 5, 20, 25, 40, 50];
                  const plannedZ = [0, 15, 25, 30, 20, 0];

                  // Actual path (stops early if crashed)
                  const actualX = hasCrashed ? [0, 10, 20, 30] : plannedX;
                  const actualY = hasCrashed ? [0, 5, 20, 25] : plannedY;
                  const actualZ = hasCrashed ? [0, 15, 25, 30] : plannedZ;

                  // Unreached path (if crashed)
                  const unreachedX = hasCrashed ? [30, 40, 50] : [];
                  const unreachedY = hasCrashed ? [25, 40, 50] : [];
                  const unreachedZ = hasCrashed ? [30, 20, 0] : [];

                  const actualColor = hasCrashed ? "#ef4444" : "#10b981"; // Red if crashed, green otherwise

                  const frames = [];
                  for (let i = 1; i <= actualX.length; i++) {
                    frames.push({
                      name: `frame${i}`,
                      data: [{
                        x: actualX.slice(0, i),
                        y: actualY.slice(0, i),
                        z: actualZ.slice(0, i),
                      }]
                    });
                  }

                  return (
                    <Plot
                      data={[
                        // 1. Start Point
                        {
                          x: [plannedX[0]],
                          y: [plannedY[0]],
                          z: [plannedZ[0]],
                          mode: "markers+text",
                          type: "scatter3d",
                          name: "Source",
                          marker: { color: "#3b82f6", size: 6, symbol: "circle" },
                          text: ["Source"],
                          textposition: "bottom center",
                          hoverinfo: "text"
                        },
                        // 2. Destination Point
                        {
                          x: [plannedX[plannedX.length - 1]],
                          y: [plannedY[plannedY.length - 1]],
                          z: [plannedZ[plannedZ.length - 1]],
                          mode: "markers+text",
                          type: "scatter3d",
                          name: "Destination",
                          marker: { color: "#10b981", size: 6, symbol: "diamond" },
                          text: ["Destination"],
                          textposition: "bottom center",
                          hoverinfo: "text"
                        },
                        // 3. Crash Point
                        ...(hasCrashed ? [{
                          x: [actualX[actualX.length - 1]],
                          y: [actualY[actualY.length - 1]],
                          z: [actualZ[actualZ.length - 1]],
                          mode: "markers+text",
                          type: "scatter3d",
                          name: "Crash Site",
                          marker: { color: "#ef4444", size: 8, symbol: "x" },
                          text: ["Crashed Here"],
                          textposition: "top center",
                          hoverinfo: "text"
                        }] : []),
                        // 4. Planned but unreached path
                        ...(hasCrashed ? [{
                          x: unreachedX,
                          y: unreachedY,
                          z: unreachedZ,
                          mode: "lines",
                          type: "scatter3d",
                          name: "Planned (Unreached)",
                          line: {
                            color: "#92400e", // Brown
                            width: 3,
                            dash: "dash"
                          },
                          hoverinfo: "none"
                        }] : []),
                        // 5. Actual Path (Animated trace)
                        {
                          x: actualX,
                          y: actualY,
                          z: actualZ,
                          mode: "lines+markers",
                          type: "scatter3d",
                          name: "Actual Path",
                          line: {
                            color: actualColor,
                            width: 5,
                          },
                          marker: {
                            size: 3,
                            color: actualColor,
                          },
                          hoverinfo: "x+y+z"
                        }
                      ]}
                      frames={frames}
                      layout={{
                        margin: { l: 0, r: 0, b: 0, t: 0 },
                        paper_bgcolor: "transparent",
                        plot_bgcolor: "transparent",
                        showlegend: false,
                        scene: {
                          xaxis: { title: "X", color: "#9ca3af", gridcolor: "#4b5563", backgroundcolor: "transparent" },
                          yaxis: { title: "Y", color: "#9ca3af", gridcolor: "#4b5563", backgroundcolor: "transparent" },
                          zaxis: { title: "Z", color: "#9ca3af", gridcolor: "#4b5563", backgroundcolor: "transparent" },
                          camera: {
                            eye: { x: 1.8, y: 1.8, z: 1.2 }
                          }
                        },
                        autosize: true,
                        font: { color: "#9ca3af" },
                        updatemenus: [
                          {
                            type: "buttons",
                            showactive: false,
                            y: -0.1,
                            x: 0.5,
                            xanchor: "center",
                            yanchor: "bottom",
                            pad: { t: 10, r: 10 },
                            buttons: [
                              {
                                label: "▶ Simulate Path",
                                method: "animate",
                                args: [
                                  null,
                                  {
                                    mode: "immediate",
                                    fromcurrent: false,
                                    transition: { duration: 300 },
                                    frame: { duration: 300, redraw: true },
                                  },
                                ],
                              },
                            ],
                            font: { color: "#fff" },
                            bgcolor: "#374151",
                            bordercolor: "#4b5563"
                          },
                        ],
                        hovermode: "closest",
                      }}
                      useResizeHandler={true}
                      style={{ width: "100%", height: "100%" }}
                      config={{ displayModeBar: false }}
                    />
                  );
                })()}
              </div>

              {/* Optional nice dark gradient overlay to give it a premium feel */}
              <div className="absolute inset-0 bg-gradient-to-tr from-gray-900/40 to-transparent pointer-events-none z-0 rounded-lg"></div>
            </div>

            {/* Line Chart: Altitude Graph */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-100 mb-4">
                Altitude (Graph)
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={[
                    { x: 0, altitude: 0 },
                    { x: 10, altitude: 15 },
                    { x: 20, altitude: 25 },
                    { x: 30, altitude: 30 },
                    { x: 40, altitude: 20 },
                    { x: 50, altitude: 0 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                  <XAxis dataKey="x" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #4b5563",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="altitude"
                    stroke="#a855f7"
                    name="Altitude (m)"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-100 mb-4">
              Summary
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Success Rate</p>
                <p className="text-2xl font-bold text-green-400">
                  {analytics.total_flights > 0
                    ? (
                      ((analytics.total_flights - analytics.crashes) /
                        analytics.total_flights) *
                      100
                    ).toFixed(1)
                    : 0}
                  %
                </p>
              </div>
              <div>
                <p className="text-gray-400">Anomaly Rate</p>
                <p className="text-2xl font-bold text-orange-400">
                  {analytics.total_flights > 0
                    ? (
                      ((analytics.crashes + analytics.geofence_breaches) /
                        analytics.total_flights) *
                      100
                    ).toFixed(1)
                    : 0}
                  %
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Empty State */}
      {!analyticsLoading && !analytics && selectedDroneId && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
          <p className="text-gray-400">No analytics data available yet.</p>
        </div>
      )}

      {/* Initial State */}
      {!selectedDroneId && !analyticsLoading && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center">
          <p className="text-gray-400">
            Select a drone from the dropdown to view analytics.
          </p>
        </div>
      )}
    </div>
  );
}

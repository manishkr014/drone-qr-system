import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminFDR() {
  const [drones, setDrones] = useState([]);
  const [selectedDroneId, setSelectedDroneId] = useState("");
  const [fdrLogs, setFdrLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dronesLoading, setDronesLoading] = useState(true);

  const token = localStorage.getItem("token");

  // -----------------------------
  // Fetch Drones
  // -----------------------------
  useEffect(() => {
    const fetchDrones = async () => {
      try {
        setDronesLoading(true);
        setError(null);

        const response = await api.get(
          "/api/drones",
          {
            params: { limit: 1000 },
          }
        );

        // Support both { data: [] } and []
        const droneData = response.data.data || response.data || [];
        setDrones(droneData);
      } catch (err) {
        console.error("Error fetching drones:", err);
        setError(err.response?.data?.error || "Failed to fetch drones");
      } finally {
        setDronesLoading(false);
      }
    };

    fetchDrones();
  }, [token]);

  // -----------------------------
  // Fetch FDR Logs
  // -----------------------------
  useEffect(() => {
    if (!selectedDroneId) {
      setFdrLogs([]);
      return;
    }

    const fetchFDRLogs = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.get(
          `/api/fdr/drone/${selectedDroneId}`
        );

        console.log("FDR API Response:", response.data);

        // FIXED HERE 👇
        setFdrLogs(response.data || []);
      } catch (err) {
        console.error("Error fetching FDR logs:", err);
        setError(err.response?.data?.error || "Failed to fetch FDR logs");
        setFdrLogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFDRLogs();
  }, [selectedDroneId, token]);

  // -----------------------------
  // Helpers
  // -----------------------------
  const formatDateTime = (dateString) => {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return dateString;
    }
  };

  const getBatteryUsed = (start, end) => {
    if (start === undefined || end === undefined) return "—";
    return `${start - end}%`;
  };

  const getRowClass = (log) => {
    const base = "border-t border-slate-700";
    if (log.crash_detected) {
      return `${base} bg-red-900 bg-opacity-30 hover:bg-opacity-40`;
    }
    if (log.geofence_breach) {
      return `${base} bg-orange-900 bg-opacity-30 hover:bg-opacity-40`;
    }
    return base;
  };

  const selectedDrone = drones.find(
    (d) => d.id === parseInt(selectedDroneId)
  );

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="p-6 bg-slate-900 min-h-screen text-slate-200 space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">
          Flight Data Recorder (FDR)
        </h1>
        <p className="text-slate-400 mt-1">
          Monitor drone flight operations and anomalies
        </p>
      </div>

      {/* Drone Selector */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
        <label className="block text-sm font-medium text-slate-300 mb-3">
          Select Drone to View Flight Data
        </label>
        <select
          value={selectedDroneId}
          onChange={(e) => setSelectedDroneId(e.target.value)}
          disabled={dronesLoading}
          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 disabled:opacity-50"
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

      {/* Error */}
      {error && (
        <div className="bg-red-900 border border-red-700 p-4 rounded text-red-200">
          {error}
        </div>
      )}

      {/* Drone Info */}
      {selectedDrone && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          <div className="grid md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-slate-400">UID</p>
              <p className="text-slate-100 font-mono">{selectedDrone.uid}</p>
            </div>
            <div>
              <p className="text-slate-400">Model</p>
              <p className="text-slate-100">{selectedDrone.model_name}</p>
            </div>
            <div>
              <p className="text-slate-400">Total Flights</p>
              <p className="text-slate-100">{fdrLogs.length}</p>
            </div>
            <div>
              <p className="text-slate-400">Compliance Status</p>
              <span className="inline-block mt-1 px-2 py-1 rounded text-xs font-semibold bg-blue-900 text-blue-200">
                {selectedDrone.compliance_status}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && selectedDroneId && (
        <div className="text-center py-12 text-slate-400">
          Loading flight data...
        </div>
      )}

      {/* Table */}
      {!loading && selectedDroneId && fdrLogs.length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-700 text-slate-300">
              <tr>
                <th className="px-6 py-4 text-left">Flight Start</th>
                <th className="px-6 py-4 text-left">Flight End</th>
                <th className="px-6 py-4 text-right">Max Altitude</th>
                <th className="px-6 py-4 text-right">Max Speed</th>
                <th className="px-6 py-4 text-right">Distance</th>
                <th className="px-6 py-4 text-right">Battery Used</th>
                <th className="px-6 py-4 text-center">Geofence</th>
                <th className="px-6 py-4 text-center">Emergency</th>
                <th className="px-6 py-4 text-center">Crash</th>
              </tr>
            </thead>
            <tbody>
              {fdrLogs.map((log) => (
                <tr key={log.id} className={getRowClass(log)}>
                  <td className="px-6 py-4">{formatDateTime(log.flight_start)}</td>
                  <td className="px-6 py-4">{formatDateTime(log.flight_end)}</td>
                  <td className="px-6 py-4 text-right">{log.max_altitude ?? "—"}</td>
                  <td className="px-6 py-4 text-right">{log.max_speed ?? "—"}</td>
                  <td className="px-6 py-4 text-right">{log.total_distance ?? "—"}</td>
                  <td className="px-6 py-4 text-right">
                    {getBatteryUsed(log.battery_start, log.battery_end)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {log.geofence_breach ? "YES" : "No"}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {log.emergency_flag ? "YES" : "No"}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {log.crash_detected ? "YES" : "No"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty */}
      {!loading && selectedDroneId && fdrLogs.length === 0 && !error && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 text-center">
          <p className="text-slate-400">
            No flight data recorded for this drone yet.
          </p>
        </div>
      )}
    </div>
  );
}
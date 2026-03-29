import { useEffect, useState } from "react";
import api from "../api/axios";

export default function IncidentPage() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await api.get("/api/incidents");
      setIncidents(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to load incidents. You might not have the correct permissions.");
      setLoading(false);
    }
  };

  const updateIncidentStatus = async (id, action) => {
    try {
      const token = localStorage.getItem("token");
      let endpoint = "";
      let payload = {};

      if (action === "assign") {
        endpoint = `/api/incidents/${id}/assign`;
      } else if (action === "resolve") {
        const rootCause = prompt("Enter root cause:");
        if (rootCause === null) return;
        const resolutionNotes = prompt("Enter resolution notes:");
        if (resolutionNotes === null) return;
        const correctiveAction = prompt("Enter corrective action:");
        if (correctiveAction === null) return;

        endpoint = `/api/incidents/${id}/resolve`;
        payload = {
          resolution_notes: resolutionNotes,
          root_cause: rootCause,
          corrective_action: correctiveAction
        };
      } else if (action === "close") {
        endpoint = `/api/incidents/${id}/close`;
      }

      await api.put(endpoint, payload);
      fetchIncidents(); // Refresh the list
    } catch (error) {
      console.error("Status update error", error);
      alert(error.response?.data?.error || "Failed to update status");
    }
  }

  return (
    <div className="p-6 bg-slate-900 min-h-screen text-slate-200">
      <h1 className="text-3xl font-bold mb-6 text-slate-100">
        Incident Management
      </h1>

      {loading ? (
        <div className="flex justify-center items-center py-12 text-slate-400">Loading incidents...</div>
      ) : error ? (
        <div className="bg-red-900/50 border border-red-700 p-4 rounded-lg text-red-200">{error}</div>
      ) : incidents.length === 0 ? (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center text-slate-400">
          <p className="text-lg">No incidents reported yet.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {incidents.map((incident) => (
            <div key={incident.id} className="bg-slate-800 border-l-4 border-slate-700 border-l-red-500 rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-bold text-red-400">
                      {incident.severity || "Unknown Incident"}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                      ${incident.status === "open" ? "bg-red-900/80 text-red-200 border border-red-700/50" :
                        incident.status === "under_investigation" ? "bg-yellow-900/80 text-yellow-200 border border-yellow-700/50" :
                          incident.status === "resolved" ? "bg-green-900/80 text-green-200 border border-green-700/50" :
                            "bg-slate-700 text-slate-300 border border-slate-600"
                      }`}>
                      {incident.status?.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm font-medium">Reported on: {new Date(incident.created_at).toLocaleString()}</p>
                </div>
              </div>

              <div className="mb-6 bg-slate-900/50 p-4 rounded-md border border-slate-700/50">
                <p className="text-slate-200 whitespace-pre-wrap">{incident.description}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-300 mb-6 border-t border-slate-700/80 pt-4">
                <div>
                  <p className="mb-2"><strong className="text-slate-400">Drone ID:</strong> <span className="font-mono bg-slate-900 px-2 py-0.5 rounded text-blue-300">{incident.drone_id}</span></p>
                  <p className="mb-2"><strong className="text-slate-400">Reporter Contact:</strong> {incident.reported_by || "Anonymous"}</p>
                  <p><strong className="text-slate-400">Assigned Investigator ID:</strong> {incident.investigator_id || "None"}</p>
                </div>
                <div>
                  <p className="mb-2"><strong className="text-slate-400">Root Cause:</strong> {incident.root_cause || "Pending Investigation"}</p>
                  <p className="mb-2"><strong className="text-slate-400">Corrective Action:</strong> {incident.corrective_action || "None"}</p>
                  <p><strong className="text-slate-400">Resolution Notes:</strong> {incident.resolution_notes || "None"}</p>
                </div>
              </div>

              <div className="flex gap-3">
                {incident.status === "open" && (
                  <button
                    onClick={() => updateIncidentStatus(incident.id, 'assign')}
                    className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-900/20 text-white px-5 py-2 rounded-md text-sm font-semibold transition-all hover:-translate-y-0.5"
                  >
                    Start Investigation
                  </button>
                )}
                {incident.status === "under_investigation" && (
                  <button
                    onClick={() => updateIncidentStatus(incident.id, 'resolve')}
                    className="bg-green-600 hover:bg-green-700 shadow-lg shadow-green-900/20 text-white px-5 py-2 rounded-md text-sm font-semibold transition-all hover:-translate-y-0.5"
                  >
                    Provide Resolution
                  </button>
                )}
                {incident.status === "resolved" && (
                  <button
                    onClick={() => updateIncidentStatus(incident.id, 'close')}
                    className="bg-slate-600 hover:bg-slate-500 shadow-lg text-white px-5 py-2 rounded-md text-sm font-semibold transition-all hover:-translate-y-0.5"
                  >
                    Close Incident
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
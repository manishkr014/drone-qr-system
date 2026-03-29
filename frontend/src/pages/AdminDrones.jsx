import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AdminDrones() {
  const [drones, setDrones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [complianceStatus, setComplianceStatus] = useState("");
  const [verifyingId, setVerifyingId] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Assign Pilot Modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedDroneForAssignment, setSelectedDroneForAssignment] = useState(null);
  const [pilots, setPilots] = useState([]);
  const [selectedPilot, setSelectedPilot] = useState("");
  const [assigningPilotId, setAssigningPilotId] = useState(false);
  const [pilotsLoading, setPilotsLoading] = useState(false);
  const [pilotsError, setPilotsError] = useState(null);
  const [assignMode, setAssignMode] = useState("existing"); // "existing" or "new"
  const [newPilotData, setNewPilotData] = useState({
    name: "", gender: "", state: "", rpc_number: "", issued_by: "", issued_on: "",
  });

  // Extract user role from JWT
  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserRole(payload.role || null);
      }
    } catch (err) {
      console.error("Error decoding token:", err);
      setUserRole(null);
    }
  }, []);

  useEffect(() => {
    const fetchDrones = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("token");

        const params = {
          page,
          limit,
          ...(search && { search }),
          ...(complianceStatus && {
            compliance_status: complianceStatus,
          }),
        };

        const response = await api.get(
          "/api/drones",
          {
            params,
          }
        );

        setDrones(response.data.data);
        setTotal(response.data.total);
      } catch (err) {
        setError(
          err.response?.data?.error || "Failed to fetch drones"
        );
        console.error("Error fetching drones:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDrones();
  }, [page, search, complianceStatus, limit]);

  const totalPages = Math.ceil(total / limit);

  const handleVerifyCompliance = async (droneId) => {
    try {
      setVerifyingId(droneId);
      const token = localStorage.getItem("token");

      await api.put(
        `/api/drones/${droneId}/verify`
      );

      // Refresh the drone list after successful verification
      const response = await api.get(
        "/api/drones",
        {
          params: {
            page,
            limit,
            ...(search && { search }),
            ...(complianceStatus && {
              compliance_status: complianceStatus,
            }),
          },
        }
      );

      setDrones(response.data.data);
      setTotal(response.data.total);
    } catch (err) {
      console.error("Error verifying compliance:", err);
      setError(
        err.response?.data?.error || "Failed to verify compliance"
      );
    } finally {
      setVerifyingId(null);
    }
  };

  const fetchPilots = async () => {
    try {
      setPilotsLoading(true);
      setPilotsError(null);
      const token = localStorage.getItem("token");

      const response = await api.get(
        "/api/pilots"
      );

      const activePilots = response.data.filter(
        (pilot) => pilot.status === "active"
      );
      setPilots(activePilots);
    } catch (err) {
      console.error("Error fetching pilots:", err);
      setPilotsError(
        err.response?.data?.error || "Failed to fetch pilots"
      );
    } finally {
      setPilotsLoading(false);
    }
  };

  const handleAssignPilotClick = (drone) => {
    setSelectedDroneForAssignment(drone);
    setSelectedPilot("");
    setPilotsError(null);
    setAssignMode("existing");
    setNewPilotData({ name: "", gender: "", state: "", rpc_number: "", issued_by: "", issued_on: "" });
    setIsAssignModalOpen(true);
    fetchPilots();
  };

  const handleAssignPilot = async () => {
    if (assignMode === "existing" && !selectedPilot) {
      setPilotsError("Please select a pilot");
      return;
    }

    try {
      setAssigningPilotId(true);
      const token = localStorage.getItem("token");

      let pilotIdToAssign = selectedPilot;

      // If creating a new pilot, register them first
      if (assignMode === "new") {
        if (!newPilotData.name || !newPilotData.rpc_number) {
          setPilotsError("Name and RPC Number are required");
          setAssigningPilotId(false);
          return;
        }

        const createRes = await api.post("/api/pilots", {
          ...newPilotData,
          status: "active",
        });

        pilotIdToAssign = createRes.data.pilot.id;
      }

      await api.put(
        `/api/drones/${selectedDroneForAssignment.id}/assign-pilot`,
        { pilot_id: parseInt(pilotIdToAssign) }
      );

      // Close modal and refresh drone list
      setIsAssignModalOpen(false);
      setSelectedDroneForAssignment(null);
      setSelectedPilot("");
      setNewPilotData({ name: "", gender: "", state: "", rpc_number: "", issued_by: "", issued_on: "" });

      // Refresh drones
      const response = await api.get(
        "/api/drones",
        {
          params: {
            page,
            limit,
            ...(search && { search }),
            ...(complianceStatus && {
              compliance_status: complianceStatus,
            }),
          },
        }
      );

      setDrones(response.data.data);
      setTotal(response.data.total);
    } catch (err) {
      console.error("Error assigning pilot:", err);
      setPilotsError(
        err.response?.data?.error || "Failed to assign pilot"
      );
    } finally {
      setAssigningPilotId(false);
    }
  };

  const handleDownloadQr = async (droneId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get(
        `/api/drones/${droneId}/qr`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `drone-qr-${droneId}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading QR:", err);
    }
  };

  const handleDeleteDrone = async (droneId) => {
    if (!window.confirm("Are you sure you want to delete this drone?")) {
      return;
    }

    try {
      setDeletingId(droneId);
      const token = localStorage.getItem("token");

      await api.put(
        `/api/drones/${droneId}/delete`
      );

      // Refresh the drone list after successful deletion
      const response = await api.get(
        "/api/drones",
        {
          params: {
            page,
            limit,
            ...(search && { search }),
            ...(complianceStatus && {
              compliance_status: complianceStatus,
            }),
          },
        }
      );

      setDrones(response.data.data);
      setTotal(response.data.total);
    } catch (err) {
      console.error("Error deleting drone:", err);
      setError(
        err.response?.data?.error || "Failed to delete drone"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getComplianceBadge = (status) => {
    const base =
      "px-3 py-1 rounded-full text-xs font-semibold";

    switch (status) {
      case "verified":
        return `${base} bg-green-900 text-green-200`;
      case "pending":
        return `${base} bg-yellow-900 text-yellow-200`;
      case "rejected":
        return `${base} bg-red-900 text-red-200`;
      default:
        return `${base} bg-slate-700 text-slate-200`;
    }
  };

  return (
    <div className="p-6 bg-slate-900 min-h-screen text-slate-200 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">
          Drone Management
        </h1>
        <p className="text-slate-400 mt-1">
          Total:{" "}
          <span className="text-slate-200 font-semibold">
            {total}
          </span>{" "}
          drones
        </p>
      </div>

      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Search UID / UIN"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg"
        />

        <select
          value={complianceStatus}
          onChange={(e) => {
            setComplianceStatus(e.target.value);
            setPage(1);
          }}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg"
        >
          <option value="">All Status</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-900 border border-red-700 p-4 rounded">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-8">
          Loading drones...
        </div>
      )}

      {/* Table */}
      {!loading && drones.length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-700 text-slate-300">
              <tr>
                <th className="px-6 py-4">UID</th>
                <th className="px-6 py-4">Model</th>
                <th className="px-6 py-4">Compliance</th>
                <th className="px-6 py-4">Pilot</th>
                <th className="px-6 py-4">RPC</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drones.map((drone) => (
                <tr
                  key={drone.id}
                  className="border-t border-slate-700"
                >
                  <td className="px-6 py-4 font-mono text-xs">
                    {drone.uid}
                  </td>
                  <td className="px-6 py-4">
                    {drone.model_name}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={getComplianceBadge(
                        drone.compliance_status
                      )}
                    >
                      {drone.compliance_status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {drone.pilot_name || "—"}
                  </td>
                  <td className="px-6 py-4">
                    {drone.rpc_number || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 flex-wrap">
                      {(userRole === "superadmin" || userRole === "compliance_manager") && (
                        <button
                          onClick={() => handleAssignPilotClick(drone)}
                          disabled={!!drone.pilot_name}
                          className={`px-3 py-1 text-xs rounded-md font-medium disabled:cursor-not-allowed transition-all ${drone.pilot_name
                              ? "bg-slate-700 text-slate-400"
                              : "bg-indigo-600 hover:bg-indigo-700 text-white"
                            }`}
                        >
                          {drone.pilot_name ? "Pilot Assigned" : "Assign Pilot"}
                        </button>
                      )}
                      {(userRole === "superadmin" || userRole === "compliance_manager") && drone.compliance_status !== "verified" && (
                        <button
                          onClick={() =>
                            handleVerifyCompliance(drone.id)
                          }
                          disabled={verifyingId === drone.id}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {verifyingId === drone.id
                            ? "Verifying..."
                            : "Verify"}
                        </button>
                      )}
                      {userRole === "superadmin" && (
                        <button
                          onClick={() => handleDeleteDrone(drone.id)}
                          disabled={deletingId === drone.id}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingId === drone.id ? "Deleting..." : "Delete"}
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadQr(drone.id)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-md font-medium"
                      >
                        Download QR
                      </button>
                      <a
                        href={`/uav/${drone.uid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-slate-600 hover:bg-slate-700 text-white text-xs rounded-md font-medium inline-block"
                      >
                        View
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty */}
      {!loading && drones.length === 0 && !error && (
        <div className="text-center py-10 text-slate-400">
          No drones found.
        </div>
      )}

      {/* Pagination */}
      {!loading && drones.length > 0 && (
        <div className="flex justify-between items-center">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-slate-700 rounded disabled:opacity-50"
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages || 1}
          </span>

          <button
            onClick={() =>
              setPage((p) =>
                Math.min(totalPages, p + 1)
              )
            }
            disabled={page >= totalPages}
            className="px-4 py-2 bg-blue-600 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Assign Pilot Modal */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Assign Pilot to {selectedDroneForAssignment?.uid}
            </h2>

            {pilotsError && (
              <div className="bg-red-900 border border-red-700 p-3 rounded mb-4 text-sm text-red-200">
                {pilotsError}
              </div>
            )}

            {/* Toggle: Existing vs New */}
            <div className="flex gap-2 mb-5">
              <button
                type="button"
                onClick={() => setAssignMode("existing")}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${assignMode === "existing"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
              >
                Select Existing Pilot
              </button>
              <button
                type="button"
                onClick={() => setAssignMode("new")}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${assignMode === "new"
                  ? "bg-green-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
              >
                + Register New Pilot
              </button>
            </div>

            <div className="space-y-4">
              {/* Existing Pilot Dropdown */}
              {assignMode === "existing" && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Select Pilot
                  </label>
                  <select
                    value={selectedPilot}
                    onChange={(e) => setSelectedPilot(e.target.value)}
                    disabled={pilotsLoading || assigningPilotId}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 disabled:opacity-50"
                  >
                    <option value="">
                      {pilotsLoading ? "Loading pilots..." : "Choose a pilot"}
                    </option>
                    {pilots.map((pilot) => (
                      <option key={pilot.id} value={pilot.id}>
                        {pilot.name} ({pilot.rpc_number})
                      </option>
                    ))}
                  </select>
                  {pilots.length === 0 && !pilotsLoading && (
                    <p className="text-slate-400 text-xs mt-2">
                      No pilots registered yet. Switch to "Register New Pilot" to create one.
                    </p>
                  )}
                </div>
              )}

              {/* New Pilot Form */}
              {assignMode === "new" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Full Name *</label>
                      <input
                        type="text"
                        value={newPilotData.name}
                        onChange={(e) => setNewPilotData({ ...newPilotData, name: e.target.value })}
                        placeholder="e.g., Rajesh Kumar"
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm placeholder-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">RPC Number *</label>
                      <input
                        type="text"
                        value={newPilotData.rpc_number}
                        onChange={(e) => setNewPilotData({ ...newPilotData, rpc_number: e.target.value })}
                        placeholder="e.g., RPC-2026-00123"
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm placeholder-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Gender</label>
                      <select
                        value={newPilotData.gender}
                        onChange={(e) => setNewPilotData({ ...newPilotData, gender: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm"
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">State</label>
                      <input
                        type="text"
                        value={newPilotData.state}
                        onChange={(e) => setNewPilotData({ ...newPilotData, state: e.target.value })}
                        placeholder="e.g., Karnataka"
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm placeholder-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Issued By</label>
                      <input
                        type="text"
                        value={newPilotData.issued_by}
                        onChange={(e) => setNewPilotData({ ...newPilotData, issued_by: e.target.value })}
                        placeholder="e.g., DGCA"
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm placeholder-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Issued On</label>
                      <input
                        type="date"
                        value={newPilotData.issued_on}
                        onChange={(e) => setNewPilotData({ ...newPilotData, issued_on: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setIsAssignModalOpen(false);
                    setSelectedDroneForAssignment(null);
                    setSelectedPilot("");
                    setPilotsError(null);
                  }}
                  disabled={assigningPilotId}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg font-medium disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignPilot}
                  disabled={
                    assigningPilotId ||
                    (assignMode === "existing" && !selectedPilot) ||
                    (assignMode === "new" && (!newPilotData.name || !newPilotData.rpc_number))
                  }
                  className="flex-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assigningPilotId
                    ? "Assigning..."
                    : assignMode === "new"
                      ? "Register & Assign"
                      : "Assign"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
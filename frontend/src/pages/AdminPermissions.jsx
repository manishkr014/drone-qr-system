import React, { useState, useEffect } from "react";
import api from "../api/axios";

export default function AdminPermissions() {
    const [permissions, setPermissions] = useState([]);
    const [drones, setDrones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const [formData, setFormData] = useState({
        drone_id: "",
        permission_reference: "",
        valid_from: "",
        valid_until: "",
    });

    const fetchPermissions = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get("/api/permissions");
            setPermissions(res.data);
        } catch (err) {
            console.error("Error fetching permissions:", err);
            setError(err.response?.data?.error || "Failed to fetch permissions");
        } finally {
            setLoading(false);
        }
    };

    const fetchDrones = async () => {
        try {
            const res = await api.get("/api/drones", { params: { limit: 1000 } });
            setDrones(res.data.data || []);
        } catch (err) {
            console.error("Error fetching drones:", err);
        }
    };

    useEffect(() => {
        fetchPermissions();
        fetchDrones();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreatePermission = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            setError(null);

            // Use FormData for multipart (document upload support)
            const data = new FormData();
            data.append("drone_id", formData.drone_id);
            data.append("permission_reference", formData.permission_reference);
            data.append("valid_from", formData.valid_from);
            data.append("valid_until", formData.valid_until);

            await api.post("/api/permissions", data);

            setSuccessMessage("Flight permission created successfully!");
            setFormData({
                drone_id: "",
                permission_reference: "",
                valid_from: "",
                valid_until: "",
            });
            setShowCreateForm(false);
            fetchPermissions();

            setTimeout(() => setSuccessMessage(""), 4000);
        } catch (err) {
            console.error("Error creating permission:", err);
            setError(err.response?.data?.error || "Failed to create permission");
        } finally {
            setCreating(false);
        }
    };

    const handleStatusUpdate = async (id, action) => {
        try {
            setError(null);
            let payload = {};

            if (action === "reject") {
                const reason = prompt("Enter rejection reason:");
                if (reason === null) return;
                payload = { rejected_reason: reason };
            }

            await api.put(`/api/permissions/${id}/${action}`, payload);

            setSuccessMessage(`Permission ${action}d successfully!`);
            fetchPermissions();
            setTimeout(() => setSuccessMessage(""), 4000);
        } catch (err) {
            console.error("Error updating permission:", err);
            setError(err.response?.data?.error || `Failed to ${action} permission`);
        }
    };

    const getStatusBadge = (status) => {
        const base = "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider";
        switch (status) {
            case "pending":
                return `${base} bg-yellow-900/80 text-yellow-200 border border-yellow-700/50`;
            case "approved":
                return `${base} bg-blue-900/80 text-blue-200 border border-blue-700/50`;
            case "active":
                return `${base} bg-green-900/80 text-green-200 border border-green-700/50`;
            case "rejected":
                return `${base} bg-red-900/80 text-red-200 border border-red-700/50`;
            case "expired":
                return `${base} bg-slate-700 text-slate-300 border border-slate-600`;
            default:
                return `${base} bg-slate-700 text-slate-300 border border-slate-600`;
        }
    };

    const getDroneUid = (droneId) => {
        const drone = drones.find((d) => d.id === droneId);
        return drone ? drone.uid : `Drone #${droneId}`;
    };

    const inputClass =
        "w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all";

    return (
        <div className="p-6 bg-slate-900 min-h-screen text-slate-200 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Flight Permissions</h1>
                    <p className="text-slate-400 mt-1">
                        Manage DGCA flight permissions for registered drones
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-900/30"
                >
                    {showCreateForm ? "✕ Cancel" : "+ New Permission"}
                </button>
            </div>

            {/* Success Message */}
            {successMessage && (
                <div className="bg-green-900 border border-green-700 rounded-lg p-4 text-green-200 flex items-center gap-2">
                    <span>✓</span> {successMessage}
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="bg-red-900 border border-red-700 rounded-lg p-4 text-red-200">
                    {error}
                </div>
            )}

            {/* Create Form */}
            {showCreateForm && (
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                    <h2 className="text-xl font-semibold text-white mb-6">
                        Create Flight Permission
                    </h2>
                    <form onSubmit={handleCreatePermission} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Select Drone *
                                </label>
                                <select
                                    name="drone_id"
                                    value={formData.drone_id}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">Choose a drone</option>
                                    {drones.map((drone) => (
                                        <option key={drone.id} value={drone.id}>
                                            {drone.uid} — {drone.model_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Permission Reference *
                                </label>
                                <input
                                    name="permission_reference"
                                    value={formData.permission_reference}
                                    onChange={handleChange}
                                    placeholder="e.g., DGCA/FP/2026/00456"
                                    required
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Valid From *
                                </label>
                                <input
                                    type="datetime-local"
                                    name="valid_from"
                                    value={formData.valid_from}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Valid Until *
                                </label>
                                <input
                                    type="datetime-local"
                                    name="valid_until"
                                    value={formData.valid_until}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={creating}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg disabled:opacity-50 transition-all"
                            >
                                {creating ? "Creating..." : "Create Permission"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
                </div>
            )}

            {/* Permissions Cards */}
            {!loading && permissions.length > 0 && (
                <div className="grid gap-4">
                    {permissions.map((perm) => (
                        <div
                            key={perm.id}
                            className="bg-slate-800 border border-slate-700 rounded-lg p-6"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="text-lg font-bold text-white">
                                            {perm.permission_reference}
                                        </h3>
                                        <span className={getStatusBadge(perm.status)}>
                                            {perm.status}
                                        </span>
                                    </div>
                                    <p className="text-slate-400 text-sm">
                                        Drone:{" "}
                                        <span className="font-mono text-blue-400">
                                            {getDroneUid(perm.drone_id)}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4 text-sm text-slate-300 mb-4">
                                <div>
                                    <p className="text-slate-500 text-xs mb-1">Valid From</p>
                                    <p>{new Date(perm.valid_from).toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-xs mb-1">Valid Until</p>
                                    <p>{new Date(perm.valid_until).toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 text-xs mb-1">Created</p>
                                    <p>{new Date(perm.created_at).toLocaleString()}</p>
                                </div>
                            </div>

                            {/* Action Buttons based on status */}
                            <div className="flex gap-3 pt-2 border-t border-slate-700">
                                {perm.status === "pending" && (
                                    <>
                                        <button
                                            onClick={() => handleStatusUpdate(perm.id, "approve")}
                                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-md transition-all"
                                        >
                                            ✓ Approve
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(perm.id, "reject")}
                                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-md transition-all"
                                        >
                                            ✕ Reject
                                        </button>
                                    </>
                                )}
                                {perm.status === "approved" && (
                                    <button
                                        onClick={() => handleStatusUpdate(perm.id, "activate")}
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-md transition-all"
                                    >
                                        ▶ Activate
                                    </button>
                                )}
                                {perm.status === "active" && (
                                    <span className="text-green-400 text-sm font-medium py-2">
                                        ✓ Permission is active and visible on QR scan
                                    </span>
                                )}
                                {perm.status === "rejected" && (
                                    <span className="text-red-400 text-sm py-2">
                                        Rejected: {perm.rejected_reason || "No reason provided"}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty */}
            {!loading && permissions.length === 0 && !error && (
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
                    <p className="text-slate-400 text-lg">
                        No flight permissions created yet. Click "New Permission" to add
                        one.
                    </p>
                </div>
            )}
        </div>
    );
}

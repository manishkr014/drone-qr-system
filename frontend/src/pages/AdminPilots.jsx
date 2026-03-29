import React, { useState, useEffect } from "react";
import api from "../api/axios";

export default function AdminPilots() {
    const [pilots, setPilots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        gender: "",
        state: "",
        rpc_number: "",
        issued_by: "",
        issued_on: "",
        status: "active",
    });

    const fetchPilots = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get("/api/pilots");
            setPilots(res.data);
        } catch (err) {
            console.error("Error fetching pilots:", err);
            setError(err.response?.data?.error || "Failed to fetch pilots");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPilots();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreatePilot = async (e) => {
        e.preventDefault();
        try {
            setCreating(true);
            setError(null);

            await api.post("/api/pilots", formData);

            setSuccessMessage("Pilot registered successfully!");
            setFormData({
                name: "",
                gender: "",
                state: "",
                rpc_number: "",
                issued_by: "",
                issued_on: "",
                status: "active",
            });
            setShowCreateForm(false);
            fetchPilots();

            setTimeout(() => setSuccessMessage(""), 4000);
        } catch (err) {
            console.error("Error creating pilot:", err);
            setError(err.response?.data?.error || "Failed to create pilot");
        } finally {
            setCreating(false);
        }
    };

    const getStatusBadge = (status) => {
        const base = "px-3 py-1 rounded-full text-xs font-semibold";
        if (status === "active") return `${base} bg-green-900 text-green-200`;
        return `${base} bg-red-900 text-red-200`;
    };

    const inputClass =
        "w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all";

    return (
        <div className="p-6 bg-slate-900 min-h-screen text-slate-200 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Remote Pilot Registry</h1>
                    <p className="text-slate-400 mt-1">
                        Manage certified remote pilots for UAV operations
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-900/30"
                >
                    {showCreateForm ? "✕ Cancel" : "+ Register Pilot"}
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
                        Register New Remote Pilot
                    </h2>
                    <form onSubmit={handleCreatePilot} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Full Name *
                                </label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g., Rajesh Kumar"
                                    required
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Gender *
                                </label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    State *
                                </label>
                                <input
                                    name="state"
                                    value={formData.state}
                                    onChange={handleChange}
                                    placeholder="e.g., Karnataka"
                                    required
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    RPC Number *
                                </label>
                                <input
                                    name="rpc_number"
                                    value={formData.rpc_number}
                                    onChange={handleChange}
                                    placeholder="e.g., RPC-2026-00123"
                                    required
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Issued By *
                                </label>
                                <input
                                    name="issued_by"
                                    value={formData.issued_by}
                                    onChange={handleChange}
                                    placeholder="e.g., DGCA"
                                    required
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-300 mb-1">
                                    Issued On *
                                </label>
                                <input
                                    type="date"
                                    name="issued_on"
                                    value={formData.issued_on}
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
                                {creating ? "Registering..." : "Register Pilot"}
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

            {/* Pilots Table */}
            {!loading && pilots.length > 0 && (
                <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-700 text-slate-300">
                            <tr>
                                <th className="px-6 py-4 text-left">Name</th>
                                <th className="px-6 py-4 text-left">Gender</th>
                                <th className="px-6 py-4 text-left">State</th>
                                <th className="px-6 py-4 text-left">RPC Number</th>
                                <th className="px-6 py-4 text-left">Issued By</th>
                                <th className="px-6 py-4 text-left">Issued On</th>
                                <th className="px-6 py-4 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pilots.map((pilot) => (
                                <tr key={pilot.id} className="border-t border-slate-700">
                                    <td className="px-6 py-4 font-medium text-white">
                                        {pilot.name}
                                    </td>
                                    <td className="px-6 py-4">{pilot.gender || "—"}</td>
                                    <td className="px-6 py-4">{pilot.state || "—"}</td>
                                    <td className="px-6 py-4 font-mono text-blue-400">
                                        {pilot.rpc_number}
                                    </td>
                                    <td className="px-6 py-4">{pilot.issued_by || "—"}</td>
                                    <td className="px-6 py-4">
                                        {pilot.issued_on
                                            ? new Date(pilot.issued_on).toLocaleDateString()
                                            : "—"}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={getStatusBadge(pilot.status)}>
                                            {pilot.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Empty */}
            {!loading && pilots.length === 0 && !error && (
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
                    <p className="text-slate-400 text-lg">
                        No pilots registered yet. Click "Register Pilot" to add one.
                    </p>
                </div>
            )}
        </div>
    );
}

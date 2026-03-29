import React, { useState, useEffect } from "react";
import api from "../api/axios";

export default function AdminAuditLogs() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState("");
  const [usernameFilter, setUsernameFilter] = useState("");
  const [actions, setActions] = useState([]);

  const token = localStorage.getItem("token");

  const fetchAuditLogs = async (currentPage, currentLimit, action, username) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append("page", currentPage);
      params.append("limit", currentLimit);
      if (action) params.append("action", action);
      if (username) params.append("username", username);

      const response = await api.get(
        `/api/audit-logs?${params.toString()}`
      );

      setAuditLogs(response.data.data || []);
      setTotal(response.data.total);
      setPage(response.data.page);
      setLimit(response.data.limit);

      if (currentPage === 1) {
        const uniqueActions = [
          ...new Set((response.data.data || []).map((log) => log.action)),
        ].sort();
        setActions(uniqueActions);
      }
    } catch (err) {
      console.error("Error fetching audit logs:", err);
      setError(err.response?.data?.error || "Failed to fetch audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs(1, limit, "", "");
  }, []);

  const handleFilterChange = () => {
    setPage(1);
    fetchAuditLogs(1, limit, actionFilter, usernameFilter);
  };

  const handlePreviousPage = () => {
    if (page > 1) {
      const newPage = page - 1;
      fetchAuditLogs(newPage, limit, actionFilter, usernameFilter);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(total / limit);
    if (page < totalPages) {
      const newPage = page + 1;
      fetchAuditLogs(newPage, limit, actionFilter, usernameFilter);
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Audit Logs</h1>
        <p className="text-slate-400">
          Track all system actions and user activities
        </p>
      </div>

      {/* Filters */}
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Action Filter */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Filter by Action
            </label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              onBlur={handleFilterChange}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            >
              <option value="">All Actions</option>
              {actions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>
          </div>

          {/* Username Filter */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Filter by Username
            </label>
            <input
              type="text"
              placeholder="Enter username..."
              value={usernameFilter}
              onChange={(e) => setUsernameFilter(e.target.value)}
              onBlur={handleFilterChange}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>

          {/* Records Per Page */}
          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Records Per Page
            </label>
            <select
              value={limit}
              onChange={(e) => {
                const newLimit = Number(e.target.value);
                setLimit(newLimit);
                fetchAuditLogs(1, newLimit, actionFilter, usernameFilter);
              }}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="text-sm text-slate-400">
        Showing {auditLogs.length} of {total} total records
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-10">
          <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-900 text-red-200 p-4 rounded-lg border border-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      {!loading && auditLogs.length > 0 && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-700 text-slate-200">
              <tr>
                <th className="px-6 py-3 text-left">Timestamp</th>
                <th className="px-6 py-3 text-left">Username</th>
                <th className="px-6 py-3 text-left">Role</th>
                <th className="px-6 py-3 text-left">Action</th>
                <th className="px-6 py-3 text-left">Entity</th>
                <th className="px-6 py-3 text-left">ID</th>
                <th className="px-6 py-3 text-left">IP</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id} className="border-t border-slate-700">
                  <td className="px-6 py-4">{formatTimestamp(log.created_at)}</td>
                  <td className="px-6 py-4 text-blue-400">{log.username}</td>
                  <td className="px-6 py-4">{log.role}</td>
                  <td className="px-6 py-4">{log.action}</td>
                  <td className="px-6 py-4">{log.entity_type}</td>
                  <td className="px-6 py-4 font-mono text-xs">
                    {log.entity_id}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">
                    {log.ip_address}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* No Data */}
      {!loading && auditLogs.length === 0 && !error && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 p-10 text-center text-slate-400">
          No audit logs found.
        </div>
      )}

      {/* Pagination */}
      {!loading && auditLogs.length > 0 && (
        <div className="flex justify-between items-center">
          <div className="text-sm text-slate-400">
            Page {page} of {totalPages}
          </div>
          <div className="flex gap-4">
            <button
              onClick={handlePreviousPage}
              disabled={page === 1}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-slate-700"
            >
              Previous
            </button>
            <button
              onClick={handleNextPage}
              disabled={page >= totalPages}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-slate-700"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}  
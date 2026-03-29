import { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "../layout/AdminLayout";

function DronesPage() {
  const [drones, setDrones] = useState([]);
  const [filteredDrones, setFilteredDrones] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [complianceFilter, setComplianceFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch drones from API
  useEffect(() => {
    const fetchDrones = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        const response = await axios.get("http://localhost:3000/api/drones", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setDrones(response.data);
        setError(null);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch drones"
        );
        console.error("Error fetching drones:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDrones();
  }, []);

  // Apply filters and search
  useEffect(() => {
    let filtered = drones;

    // Search by UID
    if (searchTerm.trim()) {
      filtered = filtered.filter((drone) =>
        drone.uid?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by compliance status
    if (complianceFilter !== "all") {
      filtered = filtered.filter(
        (drone) => drone.compliance_status === complianceFilter
      );
    }

    setFilteredDrones(filtered);
  }, [searchTerm, complianceFilter, drones]);

  // Helper functions for badge styling
  const getComplianceBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium";
    switch (status) {
      case "APPROVED":
        return `${baseClasses} bg-green-900 text-green-300`;
      case "PENDING":
        return `${baseClasses} bg-yellow-900 text-yellow-300`;
      case "REJECTED":
        return `${baseClasses} bg-red-900 text-red-300`;
      default:
        return `${baseClasses} bg-gray-700 text-gray-300`;
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium";
    switch (status) {
      case "ACTIVE":
        return `${baseClasses} bg-blue-900 text-blue-300`;
      case "INACTIVE":
        return `${baseClasses} bg-gray-700 text-gray-300`;
      case "MAINTENANCE":
        return `${baseClasses} bg-orange-900 text-orange-300`;
      default:
        return `${baseClasses} bg-gray-700 text-gray-300`;
    }
  };

  // Get unique compliance statuses for filter dropdown
  const complianceOptions = ["all", ...new Set(drones.map((d) => d.compliance_status).filter(Boolean))];

  return (
    <AdminLayout>
      <div>
        <h1 className="text-3xl font-bold text-gray-100 mb-8">
          Drone Management
        </h1>

        {/* Search and Filter Section */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search Input */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Search by UID
            </label>
            <input
              type="text"
              placeholder="Enter drone UID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
            />
          </div>

          {/* Compliance Filter Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Compliance Status
            </label>
            <select
              value={complianceFilter}
              onChange={(e) => setComplianceFilter(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors cursor-pointer"
            >
              <option value="all">All Statuses</option>
              {complianceOptions
                .filter((status) => status !== "all")
                .map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-400">
          Showing <span className="font-semibold text-gray-200">{filteredDrones.length}</span> of{" "}
          <span className="font-semibold text-gray-200">{drones.length}</span> drones
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 bg-red-900 border border-red-700 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-gray-800 rounded-lg shadow-md p-8 text-center text-gray-400">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
            <p>Loading drones...</p>
          </div>
        )}

        {/* Table */}
        {!loading && filteredDrones.length > 0 && (
          <div className="bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-700">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-700 text-gray-300 font-semibold border-b border-gray-600">
                <tr>
                  <th className="p-4">UID</th>
                  <th className="p-4">UIN</th>
                  <th className="p-4">Model</th>
                  <th className="p-4">Compliance</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Pilot</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrones.map((drone, idx) => (
                  <tr
                    key={drone.id || idx}
                    className="border-t border-gray-700 hover:bg-gray-750 transition-colors"
                  >
                    <td className="p-4 text-gray-200 font-mono text-xs">
                      {drone.uid || "—"}
                    </td>
                    <td className="p-4 text-gray-300">
                      {drone.uin || "—"}
                    </td>
                    <td className="p-4 text-gray-300">
                      {drone.model || "—"}
                    </td>
                    <td className="p-4">
                      <span className={getComplianceBadge(drone.compliance_status)}>
                        {drone.compliance_status || "UNKNOWN"}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={getStatusBadge(drone.status)}>
                        {drone.status || "UNKNOWN"}
                      </span>
                    </td>
                    <td className="p-4 text-gray-300">
                      {drone.pilot_name || drone.pilot_id || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredDrones.length === 0 && !error && (
          <div className="bg-gray-800 rounded-lg shadow-md p-12 text-center border border-gray-700">
            <p className="text-gray-400 text-lg">
              {drones.length === 0
                ? "No drones registered yet."
                : "No drones match your search criteria."}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Try adjusting your filters or search term.
            </p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default DronesPage;

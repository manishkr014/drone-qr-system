import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";

export default function PublicUav() {
  const { uid } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [loadingIncident, setLoadingIncident] = useState(false);
  const [incidentSuccess, setIncidentSuccess] = useState("");

  useEffect(() => {
    api
      .get(`/uav/${uid}`)
      .then((res) => setData(res.data))
      .catch(() => setError(true));
  }, [uid]);

  const getBadgeColor = (status) => {
    if (!status) return "bg-gray-400";
    const s = status.toLowerCase();
    if (s === "active" || s === "verified") return "bg-green-600";
    if (s === "pending") return "bg-yellow-500";
    return "bg-red-600";
  };

  const handleIncidentSubmit = async (e) => {
    e.preventDefault();

    const incident_type = e.target.incident_type.value;
    const description = e.target.description.value;
    const contact = e.target.contact.value;

    if (!description || !contact) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      setLoadingIncident(true);

      await api.post(`/uav/${uid}/incidents`, {
        incident_type,
        description,
        reporter_contact: contact,
      });

      setIncidentSuccess("Incident reported successfully.");
      e.target.reset();
      setLoadingIncident(false);
    } catch (err) {
      setLoadingIncident(false);
      alert("Failed to report incident.");
    }
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-600 text-lg">Drone not found</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const { drone, dgca_registry, permission, pilot } = data;

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* Company Header */}
      <div className="bg-white shadow-md p-6 mb-6 border-l-8 border-blue-800">
        <h1 className="text-2xl font-bold text-gray-800">
          Wingspann Global Pvt Ltd
        </h1>
        <p className="text-gray-600">
          UAV Details & Compliance Verification
        </p>
      </div>

      {/* UAV Information */}
      <div className="bg-white shadow p-6 mb-6 rounded">
        <h2 className="text-xl font-semibold mb-4">UAV Information</h2>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <p><strong>UID:</strong> {drone.uid}</p>
          <p><strong>UIN:</strong> {drone.uin}</p>
          <p><strong>Model:</strong> {drone.model_name}</p>
          <p><strong>Status:</strong> {drone.status}</p>
        </div>

        <div className={`mt-4 inline-block text-white px-4 py-1 rounded ${getBadgeColor(drone.compliance_status)}`}>
          Compliance: {drone.compliance_status}
        </div>
      </div>

      {/* UIN Registration */}
      <div className="bg-white shadow p-6 mb-6 rounded">
        <h2 className="text-xl font-semibold mb-4">
          UIN Registration Details
        </h2>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <p><strong>UAS Class:</strong> {dgca_registry?.uas_class}</p>
          <p><strong>Category:</strong> {dgca_registry?.category}</p>
          <p><strong>Sub Category:</strong> {dgca_registry?.sub_category}</p>
          <p><strong>All Up Weight:</strong> {dgca_registry?.all_up_weight} kg</p>
          <p><strong>Issued Date:</strong> {new Date(dgca_registry?.dgca_issued_date).toLocaleDateString()}</p>
          <p><strong>Owner Name:</strong> {dgca_registry?.dgca_owner_name}</p>
          <p><strong>Owner State:</strong> {dgca_registry?.dgca_owner_state}</p>
        </div>

        <div className={`mt-4 inline-block text-white px-4 py-1 rounded ${getBadgeColor(dgca_registry?.registry_status)}`}>
          Registry Status: {dgca_registry?.registry_status}
        </div>
      </div>

      {/* Flight Permission */}
      <div className="bg-white shadow p-6 mb-6 rounded">
        <h2 className="text-xl font-semibold mb-4">Flight Permission</h2>

        {permission ? (
          <>
            <div className={`inline-block text-white px-4 py-1 rounded ${getBadgeColor(permission.status)}`}>
              Permission Status: {permission.status}
            </div>

            <div className="mt-4 text-sm">
              <p><strong>Reference:</strong> {permission.permission_reference}</p>
              <p><strong>Valid From:</strong> {new Date(permission.valid_from).toLocaleDateString()}</p>
              <p><strong>Valid Until:</strong> {new Date(permission.valid_until).toLocaleDateString()}</p>
            </div>
          </>
        ) : (
          <p className="text-red-600">No active permission available</p>
        )}
      </div>

      {/* Remote Pilot */}
      <div className="bg-white shadow p-6 mb-6 rounded">
        <h2 className="text-xl font-semibold mb-4">
          Remote Pilot Details
        </h2>

        {pilot ? (
          <>
            <div className={`inline-block text-white px-4 py-1 rounded ${getBadgeColor(pilot.status)}`}>
              Pilot Status: {pilot.status}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm mt-4">
              <p><strong>Name:</strong> {pilot.name}</p>
              <p><strong>Gender:</strong> {pilot.gender}</p>
              <p><strong>State:</strong> {pilot.state}</p>
              <p><strong>RPC Number:</strong> {pilot.rpc_number}</p>
              <p><strong>Issued By:</strong> {pilot.issued_by}</p>
              <p><strong>Issued On:</strong> {new Date(pilot.issued_on).toLocaleDateString()}</p>
            </div>
          </>
        ) : (
          <p className="text-red-600">No remote pilot assigned</p>
        )}
      </div>

      {/* Incident Reporting */}
      <div className="bg-white shadow p-6 rounded border-t-4 border-red-700">
        <h2 className="text-xl font-semibold mb-4 text-red-700">
          Report Incident
        </h2>

        {incidentSuccess && (
          <div className="bg-green-100 text-green-700 p-3 mb-4 rounded">
            {incidentSuccess}
          </div>
        )}

        <form onSubmit={handleIncidentSubmit} className="space-y-4">

          <div>
            <label className="block font-medium mb-1">
              Incident Type
            </label>
            <select
              name="incident_type"
              className="w-full border p-2 rounded"
            >
              <option>Crash</option>
              <option>Hard Landing</option>
              <option>Flyaway</option>
              <option>Signal Loss</option>
              <option>Battery Failure</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1">
              Description *
            </label>
            <textarea
              name="description"
              rows="3"
              className="w-full border p-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">
              Reporter Contact *
            </label>
            <input
              name="contact"
              className="w-full border p-2 rounded"
            />
          </div>

          <button
            type="submit"
            disabled={loadingIncident}
            className="bg-red-700 text-white px-4 py-2 rounded hover:bg-red-800"
          >
            {loadingIncident ? "Submitting..." : "Submit Incident"}
          </button>

        </form>
      </div>

    </div>
  );
}
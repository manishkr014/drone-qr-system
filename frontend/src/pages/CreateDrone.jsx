import React, { useState } from 'react';
import api, { API_BASE } from '../api/axios';

const CreateDrone = () => {
  const [formData, setFormData] = useState({
    model_name: '',
    manufacture_date: '',
    serial_number: '',
    production_batch: '',
    firmware_version: '',
    config_version: '',
    status: 'active',
    uin: '',
    uas_model_name: '',
    uas_class: '',
    category: '',
    sub_category: '',
    all_up_weight: '',
    dgca_issued_date: '',
    dgca_owner_name: '',
    dgca_owner_state: '',
    registry_status: 'registered',
    compliance_status: 'compliant',
    airworthiness_certificate: '',
    safety_inspection_date: '',
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessData(null);

    try {
      const token = localStorage.getItem('token');

      const response = await api.post(
        '/api/drones',
        formData
      );

      setSuccessData({
        uid: response.data.drone.uid,
        qr_image_path: response.data.drone.qr_image_path,
      });

      // Reset form
      setFormData({
        model_name: '',
        manufacture_date: '',
        serial_number: '',
        production_batch: '',
        firmware_version: '',
        config_version: '',
        status: 'active',
        uin: '',
        uas_model_name: '',
        uas_class: '',
        category: '',
        sub_category: '',
        all_up_weight: '',
        dgca_issued_date: '',
        dgca_owner_name: '',
        dgca_owner_state: '',
        registry_status: 'registered',
        compliance_status: 'compliant',
        airworthiness_certificate: '',
        safety_inspection_date: '',
      });

    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Error creating drone'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold text-white mb-2">Create New Drone</h1>
        <p className="text-slate-400 mb-8">
          Register a new drone with DGCA compliance information
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-700 rounded-lg text-red-100">
            {error}
          </div>
        )}

        {successData && (
          <div className="mb-6 p-6 bg-green-900 border border-green-700 rounded-lg">
            <h3 className="text-green-100 text-lg font-semibold mb-4">
              ✓ Drone Created Successfully
            </h3>

            <p className="text-white font-mono text-lg">
              UID: {successData.uid}
            </p>

            {successData.qr_image_path && (
              <img
                src={`${API_BASE}/${successData.qr_image_path}`}
                alt="QR Code"
                className="w-48 h-48 border-2 border-green-700 rounded mt-4"
              />
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* Manufacturing Details */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-6">
              Manufacturing Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input name="model_name" value={formData.model_name} onChange={handleChange} placeholder="Model Name" required className="input" />
              <input name="serial_number" value={formData.serial_number} onChange={handleChange} placeholder="Serial Number" required className="input" />
              <input type="date" name="manufacture_date" value={formData.manufacture_date} onChange={handleChange} required className="input" />
              <input name="production_batch" value={formData.production_batch} onChange={handleChange} placeholder="Production Batch" required className="input" />
              <input name="firmware_version" value={formData.firmware_version} onChange={handleChange} placeholder="Firmware Version" required className="input" />
              <input name="config_version" value={formData.config_version} onChange={handleChange} placeholder="Config Version" required className="input" />
            </div>
          </div>

          {/* DGCA Registry Information */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-6">
              DGCA Registry Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input name="uin" value={formData.uin} onChange={handleChange} placeholder="UIN" className="input" />
              <input name="uas_model_name" value={formData.uas_model_name} onChange={handleChange} placeholder="UAS Model Name" required className="input" />
              <input name="uas_class" value={formData.uas_class} onChange={handleChange} placeholder="UAS Class" required className="input" />
              <input name="category" value={formData.category} onChange={handleChange} placeholder="Category" required className="input" />
              <input name="sub_category" value={formData.sub_category} onChange={handleChange} placeholder="Sub Category" required className="input" />
              <input type="number" step="0.01" name="all_up_weight" value={formData.all_up_weight} onChange={handleChange} placeholder="All Up Weight (kg)" required className="input" />
              <input name="dgca_owner_name" value={formData.dgca_owner_name} onChange={handleChange} placeholder="Owner Name" required className="input" />
              <input name="dgca_owner_state" value={formData.dgca_owner_state} onChange={handleChange} placeholder="Owner State" required className="input" />
              <input type="date" name="dgca_issued_date" value={formData.dgca_issued_date} onChange={handleChange} required className="input" />
            </div>
          </div>

          {/* Compliance */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-6">
              Compliance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input name="airworthiness_certificate" value={formData.airworthiness_certificate} onChange={handleChange} placeholder="Airworthiness Certificate" required className="input" />
              <input type="date" name="safety_inspection_date" value={formData.safety_inspection_date} onChange={handleChange} required className="input" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
          >
            {loading ? 'Creating...' : 'Create Drone'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default CreateDrone;
import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get token from localStorage
        const token = localStorage.getItem('token');

        if (!token) {
          setError('No authentication token found');
          setLoading(false);
          return;
        }

        console.log('Fetching analytics with token:', token.substring(0, 20) + '...');

        // Make API request with Authorization header
        const response = await api.get('/api/analytics');

        console.log('Analytics response received:', response.status, response.data);

        // Handle successful response - be flexible with structure
        if (response.status === 200) {
          const statsData = response.data.data || response.data.statistics || response.data;
          setStats(statsData);
          setError(null);
        } else {
          setError('Failed to load statistics: Unexpected response status');
        }
      } catch (err) {
        // Log full error details for debugging
        console.error('Full error object:', err);
        console.error('Error message:', err.message);
        console.error('Error status:', err.response?.status);
        console.error('Error data:', err.response?.data);
        console.error('Error config:', {
          url: err.config?.url,
          headers: err.config?.headers ? 'Headers included' : 'No headers'
        });

        // Set user-friendly error message
        const errorMessage = err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          'Failed to load statistics';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-slate-900 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-900 border border-red-700 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-100 mb-2">Error</h2>
            <p className="text-red-200">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-900 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Drones Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Total Drones</p>
                <p className="text-3xl font-bold text-white">
                  {stats?.total_drones || 0}
                </p>
              </div>
              <div className="text-4xl opacity-20">🚁</div>
            </div>
          </div>

          {/* Active Drones Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Active Drones</p>
                <p className="text-3xl font-bold text-white">
                  {stats?.active_drones || 0}
                </p>
              </div>
              <div className="text-4xl opacity-20">✈️</div>
            </div>
          </div>

          {/* Total Incidents Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Total Incidents</p>
                <p className="text-3xl font-bold text-white">
                  {stats?.total_incidents || 0}
                </p>
              </div>
              <div className="text-4xl opacity-20">⚠️</div>
            </div>
          </div>

          {/* Active Pilots Card */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium mb-2">Active Pilots</p>
                <p className="text-3xl font-bold text-white">
                  {stats?.total_pilots || 0}
                </p>
              </div>
              <div className="text-4xl opacity-20">👤</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


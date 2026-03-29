import axios from "axios";

/**
 * Central Axios instance with dynamic base URL.
 * 
 * Uses the same hostname the browser is currently on (so if you
 * access via 192.168.1.20:5173, API calls go to 192.168.1.20:3000).
 * This makes QR scanning from phones work automatically.
 */
const API_BASE = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000`;

const api = axios.create({
    baseURL: API_BASE,
});

// Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
export { API_BASE };

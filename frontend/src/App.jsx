import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import IncidentPage from "./pages/IncidentPage";
import AdminDrones from "./pages/AdminDrones";
import AdminFDR from "./pages/AdminFDR";
import AdminAuditLogs from "./pages/AdminAuditLogs";
import AdminPilots from "./pages/AdminPilots";
import AdminPermissions from "./pages/AdminPermissions";
import DroneAnalytics from "./pages/DroneAnalytics";
import PublicUav from "./pages/PublicUav";
import CreateDrone from "./pages/CreateDrone";

import AdminLayout from "./layout/AdminLayout";
import ProtectedRoute from "./utils/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/uav/:uid" element={<PublicUav />} />

        {/* Admin Layout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="incidents" element={<IncidentPage />} />
          <Route path="drones" element={<AdminDrones />} />
          <Route path="fdr" element={<AdminFDR />} />
          <Route path="create-drone" element={<CreateDrone />} />
          <Route path="audit-logs" element={<AdminAuditLogs />} />
          <Route path="drone-analytics" element={<DroneAnalytics />} />
          <Route path="pilots" element={<AdminPilots />} />
          <Route path="permissions" element={<AdminPermissions />} />
        </Route>

        {/* Catch unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

function Sidebar({ isOpen, toggleSidebar }) {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserRole(payload.role || null);
      }
    } catch (err) {
      console.error("Error decoding token in sidebar:", err);
    }
  }, []);

  const navItems = [
    { name: "Dashboard", path: "/admin/dashboard", roles: ["superadmin", "support_staff", "compliance_manager", "quality_manager", "auditor"] },
    { name: "Drones", path: "/admin/drones", roles: ["superadmin", "support_staff", "compliance_manager", "quality_manager", "auditor"] },
    { name: "Create Drone", path: "/admin/create-drone", roles: ["superadmin", "compliance_manager", "support_staff"] },
    { name: "Pilots", path: "/admin/pilots", roles: ["superadmin", "compliance_manager", "support_staff"] },
    { name: "Permissions", path: "/admin/permissions", roles: ["superadmin", "quality_manager", "auditor"] },
    { name: "FDR", path: "/admin/fdr", roles: ["superadmin", "compliance_manager", "support_staff", "auditor"] },
    { name: "Analytics", path: "/admin/drone-analytics", roles: ["superadmin", "support_staff", "compliance_manager", "quality_manager", "auditor"] },
    { name: "Incidents", path: "/admin/incidents", roles: ["superadmin", "quality_manager", "auditor", "support_staff"] },
    { name: "Audit Logs", path: "/admin/audit-logs", roles: ["superadmin", "auditor"] },
  ];

  const filteredNavItems = userRole
    ? navItems.filter(item => item.roles.includes(userRole))
    : navItems;

  return (
    <aside
      className={`${isOpen ? "w-64" : "w-20"
        } bg-gray-900 border-r border-gray-800 transition-all duration-300 flex flex-col`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-gray-800">
        <h2 className={`font-bold text-blue-400 ${isOpen ? "text-xl" : "text-sm"}`}>
          {isOpen ? "Admin" : "A"}
        </h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {filteredNavItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center px-4 py-3 rounded-lg transition-colors ${isOpen ? "" : "justify-center"
              } text-gray-300 hover:bg-gray-800 hover:text-blue-400`}
          >
            <span className={`${isOpen ? "" : "text-center flex-1"}`}>
              {isOpen ? item.name : item.name[0]}
            </span>
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-800 p-4 text-center text-xs text-gray-500">
        {isOpen ? "v1.0" : "v"}
      </div>
    </aside>
  );
}

export default Sidebar;

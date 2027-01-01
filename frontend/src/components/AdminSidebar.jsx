
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Megaphone,
  ClipboardList,
  Headset,
  ChartNoAxesCombined,
  Settings,
  GraduationCap,
  Building2,
  LogOut
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { name: "Manage Events", path: "/admin/events", icon: CalendarDays },
  { name: "Manage Students", path: "/admin/students", icon: Users },
  { name: "Manage Clubs", path: "/admin/clubs", icon: Building2 },
  { name: "Manage Announcements", path: "/admin/announcements", icon: Megaphone },
  { name: "Registrations", path: "/admin/registrations", icon: ClipboardList },
  { name: "Support Tickets", path: "/admin/tickets", icon: Headset },
  { name: "Analytics", path: "/admin/analytics", icon: ChartNoAxesCombined },
  { name: "Settings", path: "/admin/settings", icon: Settings }
];

function AdminSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">

      {/* BRAND */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <GraduationCap size={25} />
        </div>

        <div>
          <h2>CampusFlow</h2>
          <span>ADMIN PORTAL</span>
        </div>
      </div>

      {/* SECTION TITLE */}
      <div className="sidebar-section-title">
        ADMINISTRATION
      </div>

      {/* NAVIGATION */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* LOGOUT */}
      <button
        className="admin-logout-btn"
        onClick={handleLogout}
      >
        <LogOut size={19} />
        <span>Logout</span>
      </button>

      {/* FOOTER */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">
          <GraduationCap size={20} />
        </div>

        <div>
          <strong>CampusFlow</strong>
          <p>Administration Panel</p>
        </div>
      </div>

    </aside>
  );
}

export default AdminSidebar;

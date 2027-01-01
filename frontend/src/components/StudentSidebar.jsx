
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  Megaphone,
  Bell,
  Headset,
  Settings,
  GraduationCap,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "My Registrations", path: "/my-registrations", icon: ClipboardList },
  { name: "Clubs", path: "/clubs", icon: Users },
{ name: "Announcements", path: "/announcements", icon: Megaphone },
  { name: "Calendar", path: "/calendar", icon: CalendarDays },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Help Desk", path: "/helpdesk", icon: Headset },
  { name: "Settings", path: "/settings", icon: Settings },
];

function StudentSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <GraduationCap size={25} />
        </div>
        <div>
          <h2>CampusFlow</h2>
          <span>STUDENT PORTAL</span>
        </div>
      </div>

      <div className="sidebar-section-title">STUDENT MENU</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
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

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={19} />
        <span>Logout</span>
      </button>

      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">
          <GraduationCap size={20} />
        </div>
        <div>
          <strong>CampusFlow</strong>
          <p>Learn. Connect. Grow.</p>
        </div>
      </div>
    </aside>
  );
}

export default StudentSidebar;

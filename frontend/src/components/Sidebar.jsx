import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Megaphone,
  Users,
  Calendar,
  Headphones,
  Bell,
  Settings,
  GraduationCap
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Announcements", path: "/announcements", icon: Megaphone },
  { name: "Events", path: "/events", icon: CalendarDays },
  { name: "Clubs", path: "/clubs", icon: Users },
  { name: "Calendar", path: "/calendar", icon: Calendar },
  { name: "HelpDesk", path: "/helpdesk", icon: Headphones },
  { name: "Notifications", path: "/notifications", icon: Bell },
  { name: "Settings", path: "/settings", icon: Settings }
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <GraduationCap size={25} />
        </div>
        <h2>Campus<span>Flow</span></h2>
      </div>

      <p className="menu-title">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.name}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "menu-item active" : "menu-item"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-avatar">S</div>
        <div>
          <h4>Student Portal</h4>
          <p>Campus Member</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
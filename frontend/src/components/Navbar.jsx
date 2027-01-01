
import { Search, Bell, UserCircle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const isAdmin = user?.role?.toLowerCase() === "admin" ||
    user?.role?.toLowerCase() === "administrator";

  const notificationPath = isAdmin
    ? "/admin/notifications"
    : "/notifications";

  return (
    <header className="navbar">
      <div className="nav-left">
        <h3>Campus Portal</h3>
        <p>Manage your campus activities</p>
      </div>

      <div className="nav-right">
        <div className="search-box">
          <Search size={18} />
          <input type="text" placeholder="Search anything..." />
        </div>

        <button
          className="nav-icon"
          onClick={() => navigate(notificationPath)}
          title="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="user-profile">
          <UserCircle size={30} />
          <span>{user?.fullName || (isAdmin ? "Admin" : "Student")}</span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

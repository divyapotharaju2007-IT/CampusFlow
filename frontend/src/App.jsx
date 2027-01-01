
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import StudentSidebar from "./components/StudentSidebar";
import AdminSidebar from "./components/AdminSidebar";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";

import Events from "./pages/Events";
import Clubs from "./pages/Clubs";
import Calendar from "./pages/Calendar";
import HelpDesk from "./pages/HelpDesk";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

import Analytics from "./pages/Analytics";
import ManageEvents from "./pages/ManageEvents";
import ManageStudents from "./pages/ManageStudents";
import ManageClubs from "./pages/ManageClubs";
import ManageRegistrations from "./pages/ManageRegistrations";
import ManageTickets from "./pages/ManageTickets";
import AdminSettings from "./pages/AdminSettings";
import MyRegistrations from "./pages/MyRegistrations";
import Announcements from "./pages/Announcements";
import ManageAnnouncements from "./pages/ManageAnnouncements";
// GET USER ROLE
function getUserRole(user) {
  if (!user || typeof user !== "object") {
    return null;
  }

  const role = user.role?.toLowerCase();

  if (role === "admin" || role === "administrator") {
    return "admin";
  }

  if (role === "student") {
    return "student";
  }

  return null;
}

// PROTECTED ROUTES
function ProtectedRoute({ role }) {
  const { user } = useAuth();

  const userRole = getUserRole(user);

  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  if (userRole !== role) {
    return (
      <Navigate
        to={userRole === "admin" ? "/admin" : "/"}
        replace
      />
    );
  }

  return <Outlet />;
}

// MAIN LAYOUT
function Layout() {
  const { user } = useAuth();

  const isAdmin = getUserRole(user) === "admin";

  return (
    <div className="app-layout">
      {isAdmin ? <AdminSidebar /> : <StudentSidebar />}

      <div className="main-content">
        <Navbar />
        <Outlet />
      </div>
    </div>
  );
}

// APPLICATION ROUTES
function AppRoutes() {
  const { user } = useAuth();

  const userRole = getUserRole(user);

  const homePath =
    userRole === "admin" ? "/admin" : "/";

  return (
    <Routes>

      {/* PUBLIC ROUTES */}

      <Route
        path="/login"
        element={
          userRole
            ? <Navigate to={homePath} replace />
            : <Login />
        }
      />

      <Route
        path="/register"
        element={
          userRole
            ? <Navigate to={homePath} replace />
            : <Register />
        }
      />

      {/* STUDENT ROUTES */}

      <Route element={<ProtectedRoute role="student" />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/events" element={<Events />} />
          <Route
  path="/my-registrations"
  element={<MyRegistrations />}
/>
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/clubs" element={<Clubs />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/helpdesk" element={<HelpDesk />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* ADMIN ROUTES */}

      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/events" element={<ManageEvents />} />
          <Route path="/admin/students" element={<ManageStudents />} />
          <Route path="/admin/clubs" element={<ManageClubs />} />
          <Route path="/admin/registrations" element={<ManageRegistrations />} />
          <Route path="/admin/tickets" element={<ManageTickets />} />
          <Route path="/admin/analytics" element={<Analytics />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
<Route path="/admin/announcements" element={<ManageAnnouncements />} />
<Route
  path="/admin/notifications"
  element={<Notifications />}
/>
        </Route>
      </Route>

      {/* UNKNOWN ROUTES */}

      <Route
        path="*"
        element={
          <Navigate
            to={userRole ? homePath : "/login"}
            replace
          />
        }
      />

    </Routes>
  );
}

// MAIN APP
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

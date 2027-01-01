
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, CalendarDays, Building2, ClipboardList,
  Plus, ArrowUpRight, Megaphone, Headset,
  Clock, X, ChartNoAxesCombined, UserPlus,
  CircleAlert
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/dashboard/stats";

function AdminDashboard() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [showEventForm, setShowEventForm] = useState(false);
 const [dashboard, setDashboard] = useState({
  totalStudents: 0,
  totalEvents: 0,
  upcomingEvents: 0,
  totalRegistrations: 0,
  activeClubs: 0,
  totalAnnouncements: 0,
  recentEvents: []
});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load dashboard");
        }

        setDashboard(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboard();
    } else {
      setError("Please log in as an administrator.");
      setLoading(false);
    }
  }, [token]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const stats = [
    {
      title: "Total Students",
      value: dashboard.totalStudents,
      change: "Live data",
      icon: Users,
      color: "#818cf8"
    },
    {
      title: "Upcoming Events",
      value: dashboard.upcomingEvents,
      change: "Live data",
      icon: CalendarDays,
      color: "#38bdf8"
    },
    {
        title: "Active Clubs",
        value: dashboard.activeClubs,
        change: "Live data",
        icon: Building2,
        color: "#c084fc"
    },
    {
      title: "Registrations",
      value: dashboard.totalRegistrations,
      change: "Live data",
      icon: ClipboardList,
      color: "#2dd4bf"
    }
  ];

  const activities = [
    {
      title: "Dashboard connected",
      detail: "Statistics are fetched from MongoDB.",
      time: "Live",
      icon: UserPlus
    },
    {
      title: "Event management",
      detail: "Events are managed through the admin portal.",
      time: "Live",
      icon: CalendarDays
    },
    {
      title: "Announcement management",
      detail: "Announcements are connected to MongoDB.",
      time: "Live",
      icon: Megaphone
    },
    {
      title: "Support management",
      detail: "Support tickets currently use demo data.",
      time: "Demo",
      icon: Headset
    }
  ];

  return (
    <main className="page-content admin-dashboard">

      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">
            ADMINISTRATION / OVERVIEW
          </span>
          <h1>Admin Dashboard</h1>
          <p>Monitor and manage your campus activities from one place.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowEventForm(true)}
        >
          <Plus size={18} /> Create Event
        </button>
      </div>

      {error && (
        <div className="manage-event-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="events-empty">
          <h3>Loading dashboard...</h3>
          <p>Fetching statistics from MongoDB.</p>
        </div>
      ) : (
        <>
          <div className="admin-stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="admin-stat-card" key={stat.title}>
                  <div className="admin-stat-top">
                    <div
                      className="admin-stat-icon"
                      style={{ color: stat.color }}
                    >
                      <Icon size={22} />
                    </div>

                    <span className="stat-growth">
                      {stat.change === "Live data" && (
                        <ArrowUpRight size={15} />
                      )}
                      {stat.change}
                    </span>
                  </div>

                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>

                  <span className="stat-description">
                    {stat.change === "Live data"
                      ? "Updated from MongoDB"
                      : "Integration pending"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="admin-main-grid">

            <section className="card admin-events-card">
              <div className="admin-section-header">
                <div>
                  <h2>Recent Events</h2>
                  <p>Recently created campus events.</p>
                </div>

                <button
                  className="secondary-btn"
                  onClick={() => setShowEventForm(true)}
                >
                  <Plus size={16} /> Add Event
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Event Name</th>
                      <th>Date</th>
                      <th>Registrations</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashboard.recentEvents.map((event) => (
                      <tr key={event._id}>
                        <td>
                          <strong>{event.title}</strong>
                        </td>

                        <td>{formatDate(event.date)}</td>

                        <td>{event.registrations || 0}</td>

                        <td>
                          <span
                            className={`admin-status ${
                              event.status === "upcoming"
                                ? "published"
                                : "pending"
                            }`}
                          >
                            {event.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {dashboard.recentEvents.length === 0 && (
                      <tr>
                        <td colSpan="4">
                          No events available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card admin-quick-card">
              <h2>Quick Actions</h2>
              <p>Common administrative tasks.</p>

              <button onClick={() => setShowEventForm(true)}>
                <span className="quick-icon purple"><Plus /></span>
                <span>Create New Event</span>
                <ArrowUpRight size={17} />
              </button>

              <button onClick={() => navigate("/admin/announcements")}>
                <span className="quick-icon blue"><Megaphone /></span>
                <span>Publish Announcement</span>
                <ArrowUpRight size={17} />
              </button>

              <button onClick={() => navigate("/admin/students")}>
                <span className="quick-icon teal"><Users /></span>
                <span>Manage Students</span>
                <ArrowUpRight size={17} />
              </button>

              <button onClick={() => navigate("/admin/tickets")}>
                <span className="quick-icon orange"><Headset /></span>
                <span>Review Support Tickets</span>
                <ArrowUpRight size={17} />
              </button>
            </section>

          </div>

          <div className="admin-bottom-grid">

            <section className="card admin-activity-card">
              <div className="admin-section-header">
                <div>
                  <h2>Recent Activity</h2>
                  <p>Platform integration updates.</p>
                </div>
                <Clock size={20} />
              </div>

              {activities.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div className="activity-item" key={index}>
                    <div className="activity-icon">
                      <Icon size={18} />
                    </div>

                    <div>
                      <h4>{activity.title}</h4>
                      <p>{activity.detail}</p>
                      <span>{activity.time}</span>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="card admin-overview-card">
              <div className="admin-section-header">
                <div>
                  <h2>Campus Overview</h2>
                  <p>Live platform statistics.</p>
                </div>
                <ChartNoAxesCombined size={21} />
              </div>

              <div className="overview-row">
                <span>Student Accounts</span>
                <strong>{dashboard.totalStudents}</strong>
              </div>

              <div className="overview-progress">
                <div style={{
                  width: dashboard.totalStudents > 0 ? "100%" : "0%"
                }} />
              </div>

              <div className="overview-row">
                <span>Total Events</span>
                <strong>{dashboard.totalEvents}</strong>
              </div>

              <div className="overview-progress">
                <div style={{
                  width: dashboard.totalEvents > 0 ? "100%" : "0%"
                }} />
              </div>

              <div className="overview-row">
                <span>Event Registrations</span>
                <strong>{dashboard.totalRegistrations}</strong>
              </div>

              <div className="overview-progress">
                <div style={{
                  width: dashboard.totalRegistrations > 0 ? "100%" : "0%"
                }} />
              </div>

              <div className="admin-notice">
                <CircleAlert size={18} />
                <span>
                  Student, event, registration, club and announcement counts are live from MongoDB.
                </span>
              </div>
            </section>

          </div>
        </>
      )}

      {showEventForm && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div>
                <h2>Create New Event</h2>
                <p>Use Manage Events to create and publish events.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowEventForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <p>
                Event creation requires additional details such as category,
                description, time, venue, organizer and capacity.
              </p>

              <button
                className="primary-btn modal-submit"
                onClick={() => {
                  setShowEventForm(false);
                  navigate("/admin/events");
                }}
              >
                Go to Manage Events
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}

export default AdminDashboard;


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays, Users, Trophy, Bell, ArrowUpRight,
  Clock, MapPin, BookOpen, Code, Palette, ChevronRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000/api";

const getEventStyle = (category) => {
  switch (category) {
    case "Workshop":
    case "Academic":
      return { icon: BookOpen, color: "blue" };
    case "Cultural":
    case "Creative":
      return { icon: Palette, color: "pink" };
    default:
      return { icon: Code, color: "purple" };
  }
};

function Dashboard() {
  const { user, token } = useAuth();
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [registered, setRegistered] = useState([]);
  const [clubCount, setClubCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registering, setRegistering] = useState(null);

  const studentName = user?.fullName || user?.email?.split("@")[0] || "Student";

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");
        const headers = { Authorization: `Bearer ${token}` };

        const [eventsRes, regRes, clubsRes, annRes] = await Promise.all([
          fetch(`${API_BASE}/events`, { headers }),
          fetch(`${API_BASE}/registrations/my`, { headers }),
          fetch(`${API_BASE}/clubs`, { headers }),
          fetch(`${API_BASE}/announcements`, { headers })
        ]);

        const [eventsData, regData, clubsData, annData] = await Promise.all([
          eventsRes.json(),
          regRes.json(),
          clubsRes.json(),
          annRes.json()
        ]);

        if (!eventsRes.ok) throw new Error(eventsData.message || "Unable to load events");
        if (!regRes.ok) throw new Error(regData.message || "Unable to load registrations");
        if (!clubsRes.ok) throw new Error(clubsData.message || "Unable to load clubs");
        if (!annRes.ok) throw new Error(annData.message || "Unable to load announcements");

        setEvents((eventsData.events || []).filter((e) => e.status === "upcoming"));
        setRegistered(
          (regData.registrations || [])
            .filter((r) => r.event)
            .map((r) => r.event._id)
        );
        setClubCount((clubsData.clubs || []).filter((c) => c.active).length);
        setAnnouncements(annData.announcements || []);
      } catch (err) {
        setError(err.message || "Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboardData();
    } else {
      setLoading(false);
      setError("Please log in to view your dashboard.");
    }
  }, [token]);

  const toggleRegistration = async (eventId) => {
    if (registering) return;

    const isRegistered = registered.includes(eventId);
    setRegistering(eventId);

    try {
      const response = await fetch(`${API_BASE}/registrations/${eventId}`, {
        method: isRegistered ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update registration");
      }

      setRegistered((prev) =>
        isRegistered
          ? prev.filter((item) => item !== eventId)
          : [...prev, eventId]
      );
      setEvents((prev) =>
        prev.map((ev) =>
          ev._id === eventId
            ? {
                ...ev,
                registrations: Math.max(0, (ev.registrations || 0) + (isRegistered ? -1 : 1))
              }
            : ev
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setRegistering(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const upcomingPreview = events.slice(0, 3);
  const announcementPreview = announcements.slice(0, 3);

  return (
    <div className="student-dashboard">

      <div className="dashboard-welcome">
        <div>
          <p className="welcome-label">STUDENT PORTAL</p>
          <h1>Welcome back, {studentName} 👋</h1>
          <p>Here's what's happening around your campus today.</p>
        </div>

        <Link to="/events" className="welcome-button">
          Explore Events <ArrowUpRight size={17} />
        </Link>
      </div>

      {error && (
        <div className="manage-event-error">
          {error}
        </div>
      )}

      <div className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="stat-icon purple"><CalendarDays /></div>
          <div>
            <p>My Registrations</p>
            <h2>{loading ? "..." : registered.length}</h2>
            <span>Events joined</span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon blue"><Users /></div>
          <div>
            <p>Available Clubs</p>
            <h2>{loading ? "..." : String(clubCount).padStart(2, "0")}</h2>
            <span>Explore communities</span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon orange"><Trophy /></div>
          <div>
            <p>Upcoming Events</p>
            <h2>{loading ? "..." : events.length}</h2>
            <span>Don't miss out</span>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="stat-icon green"><Bell /></div>
          <div>
            <p>Announcements</p>
            <h2>{loading ? "..." : announcements.length}</h2>
            <span>Latest updates</span>
          </div>
        </div>

      </div>

      <div className="dashboard-content-grid">

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming Events</h2>
              <p>Discover what's happening on campus.</p>
            </div>
            <Link to="/events">View all <ChevronRight size={16} /></Link>
          </div>

          <div className="dashboard-event-list">
            {loading ? (
              <p>Loading events...</p>
            ) : upcomingPreview.length === 0 ? (
              <p>No upcoming events available.</p>
            ) : (
              upcomingPreview.map((event) => {
                const { icon: Icon, color } = getEventStyle(event.category);
                const isRegistered = registered.includes(event._id);
                const isFull = !isRegistered && (event.registrations || 0) >= event.capacity;

                return (
                  <div className="dashboard-event" key={event._id}>
                    <div className={`event-icon ${color}`}>
                      <Icon size={22} />
                    </div>

                    <div className="event-details">
                      <span className="event-category">{event.category}</span>
                      <h3>{event.title}</h3>

                      <div className="event-meta">
                        <span><CalendarDays size={14} /> {formatDate(event.date)}</span>
                        <span><Clock size={14} /> {event.time}</span>
                        <span><MapPin size={14} /> {event.venue}</span>
                      </div>
                    </div>

                    <button
                      className={isRegistered ? "registered-btn" : "register-btn"}
                      disabled={registering === event._id || isFull}
                      onClick={() => toggleRegistration(event._id)}
                    >
                      {registering === event._id
                        ? "..."
                        : isRegistered
                          ? "Registered"
                          : isFull
                            ? "Full"
                            : "Register"}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="dashboard-panel announcement-panel">
          <div className="panel-heading">
            <div>
              <h2>Announcements</h2>
              <p>Latest campus updates.</p>
            </div>
            <Link to="/announcements">View all <ChevronRight size={16} /></Link>
          </div>

          <div className="announcement-list">
            {loading ? (
              <p>Loading announcements...</p>
            ) : announcementPreview.length === 0 ? (
              <p>No announcements yet.</p>
            ) : (
              announcementPreview.map((item) => (
                <div className="dashboard-announcement" key={item._id}>
                  <div className="announcement-dot"></div>
                  <div>
                    <span className="announcement-type">{item.category || "General"}</span>
                    <h3>{item.title}</h3>
                    <p>{item.message}</p>
                    <small>{formatDate(item.createdAt)}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

      </div>

      <section className="dashboard-panel quick-access-panel">
        <div className="panel-heading">
          <div>
            <h2>Quick Access</h2>
            <p>Your campus activities, one click away.</p>
          </div>
        </div>

        <div className="quick-access-grid">
          <Link to="/events" className="quick-access-card">
            <CalendarDays />
            <div>
              <h3>Explore Events</h3>
              <p>Find and register for events.</p>
            </div>
            <ArrowUpRight />
          </Link>

          <Link to="/clubs" className="quick-access-card">
            <Users />
            <div>
              <h3>Campus Clubs</h3>
              <p>Join student communities.</p>
            </div>
            <ArrowUpRight />
          </Link>

          <Link to="/calendar" className="quick-access-card">
            <Clock />
            <div>
              <h3>Campus Calendar</h3>
              <p>Check important dates.</p>
            </div>
            <ArrowUpRight />
          </Link>

          <Link to="/helpdesk" className="quick-access-card">
            <Bell />
            <div>
              <h3>Help Desk</h3>
              <p>Get support when needed.</p>
            </div>
            <ArrowUpRight />
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Dashboard;


import { useEffect, useState } from "react";
import {
  Search, Bell, Pin, CalendarDays, ArrowRight,
  Megaphone, BookOpen, Trophy, AlertCircle,
  Clock, CheckCircle2, X, Sparkles
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/announcements";

const categories = [
  "All",
  "Academic",
  "Events",
  "General",
  "Administrative"
];

function Announcements() {
  const { token } = useAuth();

  const [announcements, setAnnouncements] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("campusReadAnnouncements") || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load announcements");
        }

        setAnnouncements(data.announcements || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAnnouncements();
    } else {
      setLoading(false);
      setError("Please log in to view announcements.");
    }
  }, [token]);

  const markAsRead = (id) => {
    if (readIds.includes(id)) return;

    const updated = [...readIds, id];
    setReadIds(updated);
    localStorage.setItem(
      "campusReadAnnouncements",
      JSON.stringify(updated)
    );
  };

  const markAllRead = () => {
    const updated = announcements.map((item) => item._id);
    setReadIds(updated);
    localStorage.setItem(
      "campusReadAnnouncements",
      JSON.stringify(updated)
    );
  };

  const filteredAnnouncements = announcements.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.message.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  const pinnedAnnouncements = filteredAnnouncements.filter(
    (item) => item.pinned
  );

  const otherAnnouncements = filteredAnnouncements.filter(
    (item) => !item.pinned
  );

  const unreadCount = announcements.filter(
    (item) => !readIds.includes(item._id)
  ).length;

  const getCategoryIcon = (itemCategory) => {
    switch (itemCategory) {
      case "Academic": return BookOpen;
      case "Events": return Trophy;
      case "Administrative": return AlertCircle;
      default: return Megaphone;
    }
  };

  const renderAnnouncement = (item) => {
    const Icon = getCategoryIcon(item.category);
    const isRead = readIds.includes(item._id);

    return (
      <article
        className={`announcement-card ${isRead ? "announcement-read" : ""}`}
        key={item._id}
      >
        <div className="announcement-icon">
          <Icon size={21} />
        </div>

        <div className="announcement-content">
          <div className="announcement-labels">
            <span className="announcement-category">
              {item.category || "General"}
            </span>

            <span className={`announcement-priority priority-${item.priority}`}>
              {item.priority} Priority
            </span>

            {item.pinned && (
              <span className="announcement-pinned">
                <Pin size={12} /> Pinned
              </span>
            )}

            {!isRead && <span className="announcement-unread-dot" />}
          </div>

          <h3>{item.title}</h3>
          <p>{item.message}</p>

          <div className="announcement-meta">
            <span>
              <CalendarDays size={14} />
              {new Date(item.createdAt).toLocaleDateString()}
            </span>
            <span>
              <Clock size={14} />
              {new Date(item.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
              })}
            </span>
            <span>{item.postedBy?.fullName || "Admin"}</span>
          </div>

          <div className="announcement-actions">
            <button
              className="announcement-read-more"
              onClick={() => {
                setSelected(item);
                markAsRead(item._id);
              }}
            >
              Read More <ArrowRight size={15} />
            </button>

            {!isRead && (
              <button
                className="announcement-mark-read"
                onClick={() => markAsRead(item._id)}
              >
                <CheckCircle2 size={15} /> Mark as read
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="announcements-page">
      <div className="announcements-header">
        <div>
          <span className="announcements-eyebrow">
            <Sparkles size={15} /> CAMPUS UPDATES
          </span>
          <h1>Announcements</h1>
          <p>Stay informed about important campus news and updates.</p>
        </div>

        <div className="announcement-header-stat">
          <Bell size={22} />
          <div>
            <strong>{unreadCount}</strong>
            <span>Unread Updates</span>
          </div>
        </div>
      </div>

      <section className="announcement-banner">
        <div>
          <span>STAY CONNECTED</span>
          <h2>Never miss what matters.</h2>
          <p>All your important campus updates in one place.</p>
        </div>
        <Megaphone size={55} />
      </section>

      <div className="announcements-toolbar">
        <div>
          <h2>Latest Updates</h2>
          <p>Browse announcements from your campus.</p>
        </div>

        <div className="announcement-toolbar-actions">
          <div className="announcement-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search announcements..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            className="announcement-all-read"
            onClick={markAllRead}
          >
            <CheckCircle2 size={16} /> Mark all read
          </button>
        </div>
      </div>

      <div className="announcement-filters">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "announcement-filter-active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {error && <p className="manage-event-error">{error}</p>}

      {loading ? (
        <p>Loading announcements...</p>
      ) : (
        <>
          {pinnedAnnouncements.length > 0 && (
            <section className="announcement-section">
              <div className="announcement-section-heading">
                <h2><Pin size={17} /> Important Announcements</h2>
                <span>{pinnedAnnouncements.length} pinned</span>
              </div>

              <div className="announcement-list">
                {pinnedAnnouncements.map(renderAnnouncement)}
              </div>
            </section>
          )}

          <section className="announcement-section">
            <div className="announcement-section-heading">
              <h2><Bell size={17} /> All Announcements</h2>
              <span>{filteredAnnouncements.length} updates</span>
            </div>

            <div className="announcement-list">
              {otherAnnouncements.map(renderAnnouncement)}
            </div>

            {filteredAnnouncements.length === 0 && (
              <div className="announcement-empty">
                <Search size={32} />
                <h3>No announcements found</h3>
                <p>Try another search or category.</p>
              </div>
            )}
          </section>
        </>
      )}

      {selected && (
        <div
          className="announcement-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="announcement-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="announcement-modal-close"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>

            <span className="announcement-category">
              {selected.category || "General"}
            </span>

            <h2>{selected.title}</h2>

            <div className="announcement-modal-meta">
              <span>
                <CalendarDays size={15} />
                {new Date(selected.createdAt).toLocaleDateString()}
              </span>
              <span>{selected.postedBy?.fullName || "Admin"}</span>
            </div>

            <p>{selected.message}</p>

            <button
              className="announcement-modal-button"
              onClick={() => setSelected(null)}
            >
              Close Announcement
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Announcements;

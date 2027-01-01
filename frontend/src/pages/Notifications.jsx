
import { useState, useEffect, useCallback } from "react";
import {
  Bell, CalendarDays, Megaphone, Trophy, BookOpen,
  CheckCheck, Trash2, Clock, CheckCircle2, Info
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/notifications";

function Notifications() {
  const { token } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    if (!token) {
      setLoading(false);
      setError("Please log in to view notifications.");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch notifications");
      }

      setNotifications(data.notifications || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Unable to mark as read");

      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, unread: false } : n)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_URL}/read-all`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Unable to mark all as read");

      setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteNotification = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Unable to delete notification");

      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const clearAll = async () => {
    if (!window.confirm("Are you sure you want to clear all notifications?")) return;

    try {
      const response = await fetch(`${API_URL}/clear-all`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error("Unable to clear notifications");

      setNotifications([]);
    } catch (err) {
      setError(err.message);
    }
  };

  const unreadCount = notifications.filter(n => n.unread).length;

  const filteredNotifications = notifications.filter(n => {
    const categoryMatch = activeFilter === "All" || n.category === activeFilter;
    return categoryMatch && (!unreadOnly || n.unread);
  });

  const filters = ["All", "Events", "Academic", "General", "Clubs"];

  const getIcon = (category) => {
    const icons = {
      Events: Trophy,
      Academic: BookOpen,
      General: Megaphone,
      Clubs: CalendarDays
    };
    return icons[category] || Info;
  };

  const getTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString();
  };

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with everything happening on your campus.</p>
        </div>

        <div className="notifications-header-actions">
          <button
            className="notification-mark-all"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={15} />
            Mark all as read
          </button>

          <button
            className="notification-clear-all"
            onClick={clearAll}
            disabled={notifications.length === 0}
          >
            <Trash2 size={15} />
            Clear all
          </button>
        </div>
      </div>

      <div className="notifications-summary">
        <div className="notification-summary-card">
          <div className="notification-summary-icon"><Bell size={20} /></div>
          <div><h3>{notifications.length}</h3><p>Total Notifications</p></div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon"><Clock size={20} /></div>
          <div><h3>{unreadCount}</h3><p>Unread Notifications</p></div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon"><CheckCircle2 size={20} /></div>
          <div><h3>{notifications.length - unreadCount}</h3><p>Read Notifications</p></div>
        </div>
      </div>

      <div className="notifications-toolbar">
        <div className="notifications-filters">
          {filters.map(filter => (
            <button
              key={filter}
              className={`notification-filter ${activeFilter === filter ? "active" : ""}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <label className="notification-unread-toggle">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={e => setUnreadOnly(e.target.checked)}
          />
          Unread only
        </label>
      </div>

      <div className="notifications-list">
        {loading ? (
          <p>Loading notifications...</p>
        ) : error ? (
          <p>{error}</p>
        ) : filteredNotifications.length > 0 ? (
          filteredNotifications.map(notification => {
            const Icon = getIcon(notification.category);

            return (
              <div
                key={notification._id}
                className={`notification-card ${notification.unread ? "unread" : ""}`}
              >
                <div className="notification-icon"><Icon size={20} /></div>

                <div className="notification-content">
                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span className="notification-category">{notification.category}</span>
                    <span>
                      <Clock size={12} style={{ display: "inline", marginRight: "4px" }} />
                      {getTime(notification.createdAt)}
                    </span>
                  </div>
                </div>

                {notification.unread && <span className="notification-unread-dot"></span>}

                <div className="notification-actions">
                  {notification.unread && (
                    <button
                      className="notification-action-btn"
                      onClick={() => markAsRead(notification._id)}
                      title="Mark as read"
                    >
                      <CheckCheck size={15} />
                    </button>
                  )}

                  <button
                    className="notification-action-btn notification-delete-btn"
                    onClick={() => deleteNotification(notification._id)}
                    title="Delete notification"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="notifications-empty">
            <div className="notifications-empty-icon"><Bell size={38} /></div>
            <h3>No notifications found</h3>
            <p>You're all caught up! Check again later for updates.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Notifications;

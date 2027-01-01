
import { useEffect, useState } from "react";
import {
  Plus, Search, Megaphone, CalendarDays,
  Edit, Trash2, X, AlertCircle, Clock
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/announcements";

function ManageAnnouncements() {
  const { token } = useAuth();

  const [announcements, setAnnouncements] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    message: "",
    category: "General",
    priority: "normal",
    pinned: false,
    expiryDate: ""
  });

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setAnnouncements(data.announcements || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load announcements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAnnouncements();
    } else {
      setLoading(false);
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...form,
            expiryDate: form.expiryDate || null
          })
        }
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setShowForm(false);
      setEditingId(null);
      setForm({
        title: "",
        message: "",
        category: "General",
        priority: "normal",
        pinned: false,
        expiryDate: ""
      });

      fetchAnnouncements();
    } catch (err) {
      setError(err.message || "Unable to save announcement");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      message: item.message,
      category: item.category || "General",
      priority: item.priority,
      pinned: Boolean(item.pinned),
      expiryDate: item.expiryDate
        ? item.expiryDate.slice(0, 10)
        : ""
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      fetchAnnouncements();
    } catch (err) {
      setError(err.message || "Unable to delete announcement");
    }
  };

  const filteredAnnouncements = announcements.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="manage-announcements-page">

      <div className="manage-announcements-header">
        <div>
          <span>ADMINISTRATION</span>
          <h1>Manage Announcements</h1>
          <p>Create and manage campus announcements.</p>
        </div>

        <button
          className="manage-announcement-add"
          onClick={() => {
            setEditingId(null);
            setForm({
              title: "",
              message: "",
              category: "General",
              priority: "normal",
              pinned: false,
              expiryDate: ""
            });
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Create Announcement
        </button>
      </div>

      <div className="manage-announcement-stats">
        <div>
          <Megaphone size={24} />
          <h2>{announcements.length}</h2>
          <p>Total Announcements</p>
        </div>

        <div>
          <AlertCircle size={24} />
          <h2>
            {announcements.filter(a => a.priority === "urgent").length}
          </h2>
          <p>Urgent Announcements</p>
        </div>
      </div>

      {error && <p className="manage-event-error">{error}</p>}

      <div className="manage-announcement-toolbar">
        <h2>All Announcements</h2>

        <div className="announcement-search">
          <Search size={18} />
          <input
            placeholder="Search announcements..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {showForm && (
        <div className="manage-announcement-form-card">
          <div className="manage-announcement-form-header">
            <h2>
              {editingId ? "Edit Announcement" : "Create Announcement"}
            </h2>
            <button onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label>Announcement Title</label>
            <input
              required
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              placeholder="Enter announcement title"
            />

            <label>Announcement Message</label>
            <textarea
              required
              rows="5"
              value={form.message}
              onChange={(e) =>
                setForm({ ...form, message: e.target.value })
              }
              placeholder="Write announcement details"
            />

            <label>Category</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              <option value="General">General</option>
              <option value="Academic">Academic</option>
              <option value="Events">Events</option>
              <option value="Administrative">Administrative</option>
            </select>

            <label>Priority</label>
            <select
              value={form.priority}
              onChange={(e) =>
                setForm({ ...form, priority: e.target.value })
              }
            >
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>

            <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(e) =>
                  setForm({ ...form, pinned: e.target.checked })
                }
                style={{ width: "auto" }}
              />
              Pin this announcement
            </label>

            <label>Expiry Date (Optional)</label>
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) =>
                setForm({ ...form, expiryDate: e.target.value })
              }
            />

            <div className="manage-announcement-form-actions">
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit">
                {editingId ? "Update Announcement" : "Publish Announcement"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p>Loading announcements...</p>
      ) : filteredAnnouncements.length === 0 ? (
        <div className="announcement-empty">
          <Megaphone size={32} />
          <h3>No announcements found</h3>
          <p>Create your first campus announcement.</p>
        </div>
      ) : (
        <div className="manage-announcement-list">
          {filteredAnnouncements.map((item) => (
            <div className="manage-announcement-card" key={item._id}>
              <div>
                <span className={`announcement-priority priority-${item.priority}`}>
                  {item.priority}
                </span>

                <h3>{item.title}</h3>
                <p>{item.message}</p>

                <div className="announcement-meta">
                  <span>
                    <CalendarDays size={14} />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span>
                    <Clock size={14} />
                    {item.postedBy?.fullName || "Admin"}
                  </span>
                </div>
              </div>

              <div className="manage-announcement-actions">
                <button onClick={() => handleEdit(item)}>
                  <Edit size={16} /> Edit
                </button>

                <button onClick={() => handleDelete(item._id)}>
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default ManageAnnouncements;

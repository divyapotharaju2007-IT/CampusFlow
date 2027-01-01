import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

import {
  Plus, Search, CalendarDays, Clock, MapPin,
  Users, Edit, Trash2, X, Eye, Code,
  Palette, Trophy, BookOpen, Music
} from "lucide-react";

const API_URL = "http://localhost:5000/api/events";

const emptyForm = {
  title: "",
  category: "Technical",
  date: "",
  time: "",
  venue: "",
  organizer: "",
  capacity: 100,
  registrations: 0,
  description: "",
  status: "Upcoming"
};

const eventIcons = {
  Technical: Code,
  Workshop: BookOpen,
  Cultural: Music,
  Sports: Trophy,
  Creative: Palette
};

function ManageEvents() {
  const { token } = useAuth();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const categories = [
    "All", "Technical", "Workshop", "Cultural", "Sports", "Creative"
  ];

  // Fetch events from MongoDB
  const fetchEvents = async () => {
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
        throw new Error(data.message || "Failed to load events");
      }

      const formattedEvents = (data.events || []).map((event) => ({
        ...event,
        id: event._id,
        date: new Date(event.date).toISOString().split("T")[0],
        status:
          event.status.charAt(0).toUpperCase() +
          event.status.slice(1)
      }));

      setEvents(formattedEvents);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchEvents();
    } else {
      setError("Please log in again to access events.");
      setLoading(false);
    }
  }, [token]);

  // Search and category filter
  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.venue.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filter === "All" || event.category === filter;

    return matchesSearch && matchesCategory;
  });

  // Statistics
  const totalRegistrations = events.reduce(
    (total, event) => total + Number(event.registrations),
    0
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingId(event.id);

    setForm({
      title: event.title,
      category: event.category,
      date: event.date,
      time: event.time,
      venue: event.venue,
      organizer: event.organizer,
      capacity: event.capacity,
      registrations: event.registrations,
      description: event.description,
      status: event.status
    });

    setError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Create or update event
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.date ||
      !form.time ||
      !form.venue.trim() ||
      !form.organizer.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (Number(form.capacity) < 1) {
      setError("Event capacity must be at least 1.");
      return;
    }

    if (
      Number(form.registrations) < 0 ||
      Number(form.registrations) > Number(form.capacity)
    ) {
      setError("Registrations cannot exceed event capacity.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const eventData = {
        title: form.title.trim(),
        category: form.category,
        description: form.description || "No description provided",
        date: form.date,
        time: form.time,
        venue: form.venue.trim(),
        organizer: form.organizer.trim(),
        capacity: Number(form.capacity),
        registrations: Number(form.registrations),
        status: form.status.toLowerCase()
      };

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(eventData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save event");
      }

      await fetchEvents();

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete event
  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete event");
      }

      await fetchEvents();

      if (selectedEvent?.id === id) {
        setSelectedEvent(null);
      }

    } catch (error) {
      setError(error.message);
    }
  };

  // Cancel or restore event
  const toggleStatus = async (id) => {
    const event = events.find((item) => item.id === id);

    if (!event) return;

    const newStatus =
      event.status === "Cancelled" ? "upcoming" : "cancelled";

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update event");
      }

      await fetchEvents();

    } catch (error) {
      setError(error.message);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="manage-events-page">

      <div className="manage-events-header">
        <div>
          <span className="manage-events-label">
            ADMINISTRATION / EVENTS
          </span>
          <h1>Manage Events</h1>
          <p>Create, organize and monitor all campus activities.</p>
        </div>

        <button className="create-event-btn" onClick={openAddModal}>
          <Plus size={18} /> Create Event
        </button>
      </div>

      {error && (
        <div className="manage-event-error">
          {error}
        </div>
      )}

      <div className="manage-event-stats">

        <div className="manage-event-stat">
          <div className="manage-event-stat-icon purple">
            <CalendarDays />
          </div>
          <div>
            <p>Total Events</p>
            <h2>{events.length}</h2>
          </div>
        </div>

        <div className="manage-event-stat">
          <div className="manage-event-stat-icon green">
            <CalendarDays />
          </div>
          <div>
            <p>Upcoming Events</p>
            <h2>
              {events.filter(e => e.status === "Upcoming").length}
            </h2>
          </div>
        </div>

        <div className="manage-event-stat">
          <div className="manage-event-stat-icon blue">
            <Users />
          </div>
          <div>
            <p>Total Registrations</p>
            <h2>{totalRegistrations}</h2>
          </div>
        </div>

        <div className="manage-event-stat">
          <div className="manage-event-stat-icon orange">
            <X />
          </div>
          <div>
            <p>Cancelled Events</p>
            <h2>
              {events.filter(e => e.status === "Cancelled").length}
            </h2>
          </div>
        </div>

      </div>

      <div className="manage-events-panel">

        <div className="manage-events-toolbar">
          <div>
            <h2>Campus Events</h2>
            <p>Manage all scheduled activities.</p>
          </div>

          <div className="manage-event-search">
            <Search size={17} />
            <input
              placeholder="Search event or venue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="manage-event-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={
                filter === item ? "manage-event-filter-active" : ""
              }
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="manage-events-list">

          {loading ? (
            <p>Loading events...</p>
          ) : (
            <>
              {filteredEvents.map((event) => {
                const Icon =
                  eventIcons[event.category] || CalendarDays;

                const seatsLeft =
                  event.capacity - event.registrations;

                return (
                  <div className="manage-event-card" key={event.id}>

                    <div className="manage-event-icon">
                      <Icon size={24} />
                    </div>

                    <div className="manage-event-details">

                      <div className="manage-event-title-row">
                        <h3>{event.title}</h3>

                        <span
                          className={`manage-event-status ${event.status.toLowerCase()}`}
                        >
                          {event.status}
                        </span>
                      </div>

                      <span className="manage-event-category">
                        {event.category}
                      </span>

                      <div className="manage-event-meta">
                        <span>
                          <CalendarDays size={14} />
                          {formatDate(event.date)}
                        </span>

                        <span>
                          <Clock size={14} />
                          {event.time}
                        </span>

                        <span>
                          <MapPin size={14} />
                          {event.venue}
                        </span>

                        <span>
                          <Users size={14} />
                          {event.registrations}/{event.capacity} registered
                        </span>
                      </div>

                      <div className="manage-event-progress">
                        <div>
                          <span>Registration capacity</span>
                          <strong>{seatsLeft} seats left</strong>
                        </div>

                        <div className="manage-event-progress-track">
                          <div
                            style={{
                              width: `${
                                Math.min(
                                  100,
                                  (event.registrations / event.capacity) * 100
                                )
                              }%`
                            }}
                          />
                        </div>
                      </div>

                    </div>

                    <div className="manage-event-actions">

                      <button
                        className="manage-event-view"
                        onClick={() => setSelectedEvent(event)}
                        title="View details"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        className="manage-event-edit"
                        onClick={() => openEditModal(event)}
                        title="Edit event"
                      >
                        <Edit size={16} />
                      </button>

                      <button
                        className="manage-event-delete"
                        onClick={() => deleteEvent(event.id)}
                        title="Delete event"
                      >
                        <Trash2 size={16} />
                      </button>

                      <button
                        className="manage-event-cancel"
                        onClick={() => toggleStatus(event.id)}
                      >
                        {event.status === "Cancelled"
                          ? "Restore"
                          : "Cancel Event"}
                      </button>

                    </div>

                  </div>
                );
              })}
            </>
          )}

        </div>

        {!loading && filteredEvents.length === 0 && (
          <div className="manage-events-empty">
            <CalendarDays size={35} />
            <h3>No events found</h3>
            <p>Try another search or category.</p>
          </div>
        )}

      </div>

      {/* Create and Edit Modal */}
      {showModal && (
        <div className="manage-event-overlay">
          <div className="manage-event-modal">

            <div className="manage-event-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Event" : "Create New Event"}
                </h2>
                <p>Enter the event details below.</p>
              </div>

              <button onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Event Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter event name"
              />

              <div className="manage-event-form-grid">

                <div>
                  <label>Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {categories.slice(1).map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option>Upcoming</option>
                    <option>Cancelled</option>
                  </select>
                </div>

              </div>

              <div className="manage-event-form-grid">

                <div>
                  <label>Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label>Time *</label>
                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <label>Venue *</label>
              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="Enter venue"
              />

              <label>Organizer *</label>
              <input
                name="organizer"
                value={form.organizer}
                onChange={handleChange}
                placeholder="Club or department name"
              />

              <div className="manage-event-form-grid">

                <div>
                  <label>Maximum Capacity</label>
                  <input
                    type="number"
                    min="1"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label>Current Registrations</label>
                  <input
                    type="number"
                    min="0"
                    name="registrations"
                    value={form.registrations}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <label>Description</label>
              <textarea
                name="description"
                rows="3"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the event..."
              />

              {error && (
                <p className="manage-event-error">{error}</p>
              )}

              <div className="manage-event-modal-actions">

                <button
                  type="button"
                  className="manage-event-modal-cancel"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="manage-event-modal-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Event"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* View Event Modal */}
      {selectedEvent && (
        <div
          className="manage-event-overlay"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="manage-event-modal event-view-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="manage-event-modal-header">
              <div>
                <span className="manage-event-category">
                  {selectedEvent.category}
                </span>
                <h2>{selectedEvent.title}</h2>
              </div>

              <button onClick={() => setSelectedEvent(null)}>
                <X />
              </button>
            </div>

            <p className="manage-event-description">
              {selectedEvent.description}
            </p>

            <div className="manage-event-view-info">
              <p>
                <CalendarDays />
                {formatDate(selectedEvent.date)}
              </p>

              <p>
                <Clock />
                {selectedEvent.time}
              </p>

              <p>
                <MapPin />
                {selectedEvent.venue}
              </p>

              <p>
                <Users />
                {selectedEvent.registrations} / {selectedEvent.capacity} registrations
              </p>
            </div>

            <div className="manage-event-view-info">
              <p>
                Organizer: <strong>{selectedEvent.organizer}</strong>
              </p>

              <p>
                Status: <strong>{selectedEvent.status}</strong>
              </p>
            </div>

            <button
              className="manage-event-modal-save"
              onClick={() => setSelectedEvent(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageEvents;

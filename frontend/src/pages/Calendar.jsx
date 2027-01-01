
import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft, ChevronRight, CalendarDays, Clock,
  MapPin, X, Sparkles, Filter
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/events";

const categories = ["All", "Technical", "Creative", "Academic", "Workshop", "Cultural", "Sports"];

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getEventColor = (category) => {
  const colors = {
    Academic: "gold",
    Workshop: "pink",
    Cultural: "green",
    Sports: "green",
    Technical: "purple",
    Creative: "pink"
  };

  return colors[category] || "purple";
};

export default function Calendar() {
  const { token } = useAuth();

  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEvents = useCallback(async () => {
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
        throw new Error(data.message || "Unable to fetch events");
      }

      const formattedEvents = (data.events || [])
        .filter((event) => event.status === "upcoming")
        .map((event) => ({
          id: event._id,
          title: event.title,
          date: new Date(event.date).toISOString().split("T")[0],
          time: event.time,
          location: event.venue,
          category: event.category,
          color: getEventColor(event.category),
          description: event.description
        }));

      setEvents(formattedEvents);
    } catch (err) {
      setError(err.message || "Unable to load calendar events");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchEvents();
    } else {
      setLoading(false);
      setError("Please log in to view the calendar.");
    }
  }, [token, fetchEvents]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dateKey = (day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const filteredEvents = events.filter(
    (event) => category === "All" || event.category === category
  );

  const selectedEvents = filteredEvents.filter(
    (event) => event.date === selectedDate
  );

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
    setSelectedDate("");
  };

  const monthEvents = filteredEvents.filter((event) => {
    const eventDate = new Date(event.date + "T00:00:00");

    return (
      eventDate.getFullYear() === year &&
      eventDate.getMonth() === month
    );
  });

  const today = new Date();

  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(todayKey);
  };

  return (
    <div className="calendar-page">

      <div className="calendar-header">
        <div>
          <span className="calendar-eyebrow">
            <Sparkles size={14} /> CAMPUS PLANNER
          </span>
          <h1>Campus Calendar</h1>
          <p>Stay organized and never miss an important campus event.</p>
        </div>

        <div className="calendar-header-info">
          <CalendarDays size={19} />
          <span>{monthEvents.length} events this month</span>
        </div>
      </div>

      {error && <p className="manage-event-error">{error}</p>}

      <div className="calendar-layout">

        <section className="calendar-main-card">

          <div className="calendar-toolbar">
            <div>
              <h2>
                {currentDate.toLocaleString("en-US", {
                  month: "long",
                  year: "numeric"
                })}
              </h2>
              <p>Manage your academic and campus schedule</p>
            </div>

            <div className="calendar-navigation">
              <button onClick={() => changeMonth(-1)}>
                <ChevronLeft size={19} />
              </button>

              <button onClick={goToToday}>
                Today
              </button>

              <button onClick={() => changeMonth(1)}>
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div className="calendar-filters">
            <span><Filter size={15} /> Filter:</span>

            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="calendar-empty-state">
              <p>Loading calendar events...</p>
            </div>
          ) : (
            <div className="calendar-grid">

              {weekdays.map((day) => (
                <div className="calendar-weekday" key={day}>
                  {day}
                </div>
              ))}

              {Array.from({ length: firstDay }).map((_, index) => (
                <div
                  className="calendar-day empty"
                  key={`empty-${index}`}
                />
              ))}

              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const key = dateKey(day);

                const dayEvents = filteredEvents.filter(
                  (event) => event.date === key
                );

                return (
                  <button
                    key={key}
                    className={`calendar-day ${
                      selectedDate === key ? "selected" : ""
                    } ${todayKey === key ? "today" : ""}`}
                    onClick={() => setSelectedDate(key)}
                  >
                    <span className="calendar-date-number">{day}</span>

                    <div className="calendar-day-events">
                      {dayEvents.slice(0, 2).map((event) => (
                        <span
                          key={event.id}
                          className={`calendar-event-dot ${event.color}`}
                          title={event.title}
                        >
                          {event.title}
                        </span>
                      ))}

                      {dayEvents.length > 2 && (
                        <small>+{dayEvents.length - 2} more</small>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="calendar-legend">
            <span><i className="purple" /> Technical</span>
            <span><i className="pink" /> Workshop / Creative</span>
            <span><i className="gold" /> Academic</span>
            <span><i className="green" /> Cultural / Sports</span>
          </div>

        </section>

        <aside className="calendar-side-panel">

          <div className="calendar-side-heading">
            <div>
              <span>YOUR SCHEDULE</span>
              <h3>
                {selectedDate
                  ? new Date(selectedDate + "T00:00:00").toLocaleDateString(
                      "en-US",
                      { day: "numeric", month: "long" }
                    )
                  : "Select a date"}
              </h3>
            </div>

            <CalendarDays size={23} />
          </div>

          {selectedEvents.length > 0 ? (
            <div className="calendar-event-list">
              {selectedEvents.map((event) => (
                <div
                  className="calendar-event-card"
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                >
                  <div className={`calendar-event-line ${event.color}`} />

                  <span className="calendar-event-category">
                    {event.category}
                  </span>

                  <h4>{event.title}</h4>

                  <p><Clock size={14} /> {event.time}</p>
                  <p><MapPin size={14} /> {event.location}</p>

                  <button>
                    View Details <ChevronRight size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="calendar-empty-state">
              <CalendarDays size={36} />
              <h4>No events scheduled</h4>
              <p>Select another date to view campus activities.</p>
            </div>
          )}

          <div className="calendar-upcoming">
            <h4>Upcoming Events</h4>

            {monthEvents
              .filter((event) => event.date >= todayKey)
              .slice(0, 3)
              .map((event) => (
                <div
                  className="calendar-upcoming-item"
                  key={event.id}
                  onClick={() => setSelectedDate(event.date)}
                >
                  <div className="calendar-upcoming-date">
                    {new Date(event.date + "T00:00:00").getDate()}

                    <small>
                      {new Date(event.date + "T00:00:00")
                        .toLocaleString("en-US", { month: "short" })}
                    </small>
                  </div>

                  <div>
                    <strong>{event.title}</strong>
                    <p>{event.time}</p>
                  </div>
                </div>
              ))}

            {monthEvents.filter((event) => event.date >= todayKey).length === 0 && (
              <p>No upcoming events this month.</p>
            )}
          </div>

        </aside>
      </div>

      {selectedEvent && (
        <div
          className="calendar-modal-overlay"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="calendar-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="calendar-modal-close"
              onClick={() => setSelectedEvent(null)}
            >
              <X size={19} />
            </button>

            <span className="calendar-modal-label">
              {selectedEvent.category}
            </span>

            <h2>{selectedEvent.title}</h2>
            <p>{selectedEvent.description}</p>

            <div className="calendar-modal-info">
              <span>
                <CalendarDays size={17} />
                {new Date(selectedEvent.date + "T00:00:00")
                  .toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}
              </span>

              <span><Clock size={17} /> {selectedEvent.time}</span>
              <span><MapPin size={17} /> {selectedEvent.location}</span>
            </div>

            <button
              className="calendar-modal-done"
              onClick={() => setSelectedEvent(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

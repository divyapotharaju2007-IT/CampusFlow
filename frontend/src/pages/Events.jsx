
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

import {
  Search, CalendarDays, MapPin, Clock, Users,
  ArrowRight, CheckCircle2, Sparkles, Filter
} from "lucide-react";

const API_URL = "http://localhost:5000/api/events";
const REGISTRATION_URL = "http://localhost:5000/api/registrations";

const categories = [
  "All Events", "Technical", "Workshop",
  "Cultural", "Creative", "Sports"
];

const eventImages = {
  Technical: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=900",
  Workshop: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900",
  Cultural: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900",
  Creative: "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=900",
  Sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900"
};

function Events() {
  const { token } = useAuth();

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Events");
  const [registered, setRegistered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registering, setRegistering] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [eventResponse, registrationResponse] = await Promise.all([
          fetch(API_URL, { headers }),
          fetch(`${REGISTRATION_URL}/my`, { headers })
        ]);

        const eventData = await eventResponse.json();
        const registrationData = await registrationResponse.json();

        if (!eventResponse.ok) {
          throw new Error(eventData.message || "Unable to load events");
        }

        if (!registrationResponse.ok) {
          throw new Error(registrationData.message || "Unable to load registrations");
        }

        const formattedEvents = (eventData.events || [])
          .filter((event) => event.status === "upcoming")
          .map((event) => ({
            ...event,
            id: event._id,
            date: new Date(event.date).toISOString().split("T")[0],
            image: eventImages[event.category] || eventImages.Technical,
            attendees: event.registrations || 0
          }));

        setEvents(formattedEvents);

        setRegistered(
          (registrationData.registrations || [])
            .filter((registration) => registration.event)
            .map((registration) => registration.event._id)
        );

      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchData();
    } else {
      setError("Please log in to view campus events.");
      setLoading(false);
    }
  }, [token]);

  const handleRegister = async (eventId) => {
    if (registering) return;

    const isRegistered = registered.includes(eventId);
    setRegistering(eventId);

    try {
      const response = await fetch(
        `${REGISTRATION_URL}/${eventId}`,
        {
          method: isRegistered ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setRegistered((previous) =>
        isRegistered
          ? previous.filter((id) => id !== eventId)
          : [...previous, eventId]
      );

      setEvents((previous) =>
        previous.map((event) =>
          event.id === eventId
            ? {
                ...event,
                attendees: Math.max(
                  0,
                  event.attendees + (isRegistered ? -1 : 1)
                )
              }
            : event
        )
      );

      alert(data.message);

    } catch (error) {
      alert(error.message);
    } finally {
      setRegistering(null);
    }
  };

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.venue.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All Events" || event.category === category;

    return matchesSearch && matchesCategory;
  });

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const formatTime = (time) => {
    if (!time) return "";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  const featuredEvent = events[0];

  return (
    <div className="events-page">

      <div className="events-header">
        <div>
          <span className="events-eyebrow">
            <Sparkles size={15} /> CAMPUS EXPERIENCES
          </span>

          <h1>Discover Events</h1>

          <p>
            Find exciting opportunities and make your campus life memorable.
          </p>
        </div>

        <div className="events-header-stat">
          <CalendarDays size={22} />
          <div>
            <strong>{events.length}</strong>
            <span>Upcoming Events</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="manage-event-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="events-empty">
          <CalendarDays size={30} />
          <h3>Loading events...</h3>
          <p>Please wait while we fetch campus events.</p>
        </div>
      ) : (
        <>
          {featuredEvent && (
            <section className="featured-event">
              <img src={featuredEvent.image} alt={featuredEvent.title} />

              <div className="featured-overlay">
                <span className="featured-badge">
                  <Sparkles size={14} /> FEATURED EVENT
                </span>

                <h2>{featuredEvent.title}</h2>
                <p>{featuredEvent.description}</p>

                <div className="featured-details">
                  <span>
                    <CalendarDays size={15} />
                    {formatDate(featuredEvent.date)}
                  </span>

                  <span>
                    <MapPin size={15} />
                    {featuredEvent.venue}
                  </span>
                </div>

                <button
                  className="featured-button"
                  disabled={
                    registering === featuredEvent.id ||
                    (!registered.includes(featuredEvent.id) &&
                      featuredEvent.attendees >= featuredEvent.capacity)
                  }
                  onClick={() => handleRegister(featuredEvent.id)}
                >
                  {registering === featuredEvent.id
                    ? "Please wait..."
                    : registered.includes(featuredEvent.id)
                    ? "Cancel Registration"
                    : featuredEvent.attendees >= featuredEvent.capacity
                    ? "Event Full"
                    : "Register Now"}

                  <ArrowRight size={17} />
                </button>
              </div>
            </section>
          )}

          <div className="events-toolbar">
            <div>
              <h2>Explore All Events</h2>
              <p>Choose an event that interests you.</p>
            </div>

            <div className="events-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search events or venues..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="events-categories">
            <Filter size={17} />

            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "category-active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="events-grid">
            {filteredEvents.map((event) => (
              <article className="event-card" key={event.id}>
                <div className="event-image">
                  <img src={event.image} alt={event.title} />

                  <span className="event-category">
                    {event.category}
                  </span>
                </div>

                <div className="event-card-content">
                  <h3>{event.title}</h3>

                  <p className="event-description">
                    {event.description}
                  </p>

                  <div className="event-info">
                    <span>
                      <CalendarDays size={15} />
                      {formatDate(event.date)}
                    </span>

                    <span>
                      <Clock size={15} />
                      {formatTime(event.time)}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {event.venue}
                    </span>

                    <span>
                      <Users size={15} />
                      {event.attendees} / {event.capacity} participants
                    </span>
                  </div>

                  <button
                    className={`event-register ${
                      registered.includes(event.id) ? "registered" : ""
                    }`}
                    disabled={
                      registering === event.id ||
                      (!registered.includes(event.id) &&
                        event.attendees >= event.capacity)
                    }
                    onClick={() => handleRegister(event.id)}
                  >
                    {registering === event.id ? (
                      "Please wait..."
                    ) : registered.includes(event.id) ? (
                      <>
                        <CheckCircle2 size={17} />
                        Registered
                      </>
                    ) : event.attendees >= event.capacity ? (
                      "Event Full"
                    ) : (
                      <>
                        Register Now
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredEvents.length === 0 && (
            <div className="events-empty">
              <Search size={30} />
              <h3>No events found</h3>
              <p>Try another search or category.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Events;

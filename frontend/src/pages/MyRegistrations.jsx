
import { useEffect, useState } from "react";
import { CalendarDays, Clock, MapPin, Users, XCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/registrations";

function MyRegistrations() {
  const { token } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/my`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load registrations");
      }

      setRegistrations(data.registrations || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchRegistrations();
    } else {
      setError("Please log in to view your registrations.");
      setLoading(false);
    }
  }, [token]);

  const cancelRegistration = async (eventId) => {
    if (cancelling) return;

    if (!window.confirm("Are you sure you want to cancel this registration?")) {
      return;
    }

    try {
      setCancelling(eventId);

      const response = await fetch(`${API_URL}/${eventId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setRegistrations((previous) =>
        previous.filter((item) => item.event?._id !== eventId)
      );

      alert(data.message);
    } catch (error) {
      alert(error.message);
    } finally {
      setCancelling(null);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  if (loading) {
    return (
      <div className="events-empty">
        <h3>Loading registrations...</h3>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="events-header">
        <div>
          <span className="events-eyebrow">CAMPUS EXPERIENCES</span>
          <h1>My Registrations</h1>
          <p>View and manage the events you have registered for.</p>
        </div>

        <div className="events-header-stat">
          <CalendarDays size={22} />
          <div>
            <strong>{registrations.length}</strong>
            <span>Registered Events</span>
          </div>
        </div>
      </div>

      {error && <div className="manage-event-error">{error}</div>}

      {!error && registrations.length === 0 ? (
        <div className="events-empty">
          <CalendarDays size={32} />
          <h3>No registrations yet</h3>
          <p>Explore campus events and register for one!</p>
        </div>
      ) : (
        <div className="events-grid">
          {registrations.map((registration) => {
            const event = registration.event;

            if (!event) return null;

            return (
              <article className="event-card" key={registration._id}>
                <div className="event-card-content">
                  <span className="event-category">
                    {event.category}
                  </span>

                  <h3>{event.title}</h3>
                  <p className="event-description">{event.description}</p>

                  <div className="event-info">
                    <span>
                      <CalendarDays size={15} />
                      {formatDate(event.date)}
                    </span>

                    <span>
                      <Clock size={15} />
                      {event.time}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {event.venue}
                    </span>

                    <span>
                      <Users size={15} />
                      {event.registrations} participants
                    </span>
                  </div>

                  <button
                    className="event-register"
                    disabled={cancelling === event._id}
                    onClick={() => cancelRegistration(event._id)}
                  >
                    <XCircle size={17} />
                    {cancelling === event._id
                      ? "Cancelling..."
                      : "Cancel Registration"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MyRegistrations;

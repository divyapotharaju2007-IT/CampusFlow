
import { useState, useEffect } from "react";
import {
  Headphones, Plus, Search, MessageCircle, Clock,
  CheckCircle2, AlertCircle, X, Send, LifeBuoy,
  BookOpen, Monitor, CreditCard, CalendarDays,
  ChevronDown, Ticket, Trash2
} from "lucide-react";

const categories = [
  "Technical Issue",
  "Academic Support",
  "Event Registration",
  "Account Access",
  "Payment Issue",
  "Other"
];

const initialTickets = [
  {
    id: "CF-1001",
    subject: "Unable to access student dashboard",
    category: "Technical Issue",
    priority: "High",
    status: "In Progress",
    description: "The dashboard is not loading after login.",
    date: "2026-12-30",
    reply: "Our technical team is investigating this issue."
  },
  {
    id: "CF-1002",
    subject: "Event registration confirmation",
    category: "Event Registration",
    priority: "Medium",
    status: "Resolved",
    description: "I have registered for the coding hackathon but haven't received confirmation.",
    date: "2026-12-28",
    reply: "Your registration has been confirmed."
  },
  {
    id: "CF-1003",
    subject: "Unable to update profile",
    category: "Account Access",
    priority: "Low",
    status: "Open",
    description: "I am unable to update my phone number.",
    date: "2026-12-31",
    reply: ""
  }
];

const faqs = [
  {
    question: "How can I register for a campus event?",
    answer: "Open the Events page, select your preferred event and click the Register button."
  },
  {
    question: "How do I track my support ticket?",
    answer: "Visit the Help Desk page and check the status displayed on your ticket card."
  },
  {
    question: "What should I do if I forget my password?",
    answer: "Contact the administrator through the Help Desk for account recovery assistance."
  },
  {
    question: "How can I join a student club?",
    answer: "Visit the Clubs page, select a club and click Join Club."
  },
  {
    question: "How long does ticket resolution take?",
    answer: "Resolution time depends on the issue category and priority. You can track progress from your ticket list."
  }
];

function HelpDesk() {
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem("campusHelpTickets");
      return saved ? JSON.parse(saved) : initialTickets;
    } catch {
      return initialTickets;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedFAQ, setExpandedFAQ] = useState(null);

  const [form, setForm] = useState({
    subject: "",
    category: "Technical Issue",
    priority: "Medium",
    description: ""
  });

  useEffect(() => {
    localStorage.setItem("campusHelpTickets", JSON.stringify(tickets));
  }, [tickets]);

  const openCount = tickets.filter(t => t.status === "Open").length;
  const progressCount = tickets.filter(t => t.status === "In Progress").length;
  const resolvedCount = tickets.filter(t => t.status === "Resolved").length;

  const createTicket = (e) => {
    e.preventDefault();

    if (!form.subject.trim() || !form.description.trim()) {
      alert("Please complete all required fields.");
      return;
    }

    const newTicket = {
      ...form,
      id: `CF-${Date.now().toString().slice(-6)}`,
      status: "Open",
      date: new Date().toISOString().slice(0, 10),
      reply: ""
    };

    setTickets(prev => [newTicket, ...prev]);

    setForm({
      subject: "",
      category: "Technical Issue",
      priority: "Medium",
      description: ""
    });

    setShowForm(false);
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
      ticket.id.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" || ticket.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const deleteTicket = (id) => {
    if (window.confirm("Delete this ticket?")) {
      setTickets(prev => prev.filter(ticket => ticket.id !== id));
    }
  };

  return (
    <div className="helpdesk-page">

      {/* Header */}
      <div className="helpdesk-header">
        <div>
          <span className="helpdesk-eyebrow">
            <Headphones size={15} /> STUDENT SUPPORT CENTER
          </span>
          <h1>Help Desk</h1>
          <p>We're here to help you. Raise a ticket and get support.</p>
        </div>

        <button
          className="helpdesk-create-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} /> Create Ticket
        </button>
      </div>

      {/* Welcome Banner */}
      <div className="helpdesk-banner">
        <div className="helpdesk-banner-icon">
          <LifeBuoy size={31} />
        </div>
        <div>
          <h2>Need assistance?</h2>
          <p>Our campus support team is ready to help you resolve your issues.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="helpdesk-stats">

        <div className="helpdesk-stat-card">
          <div className="helpdesk-stat-icon">
            <Ticket size={21} />
          </div>
          <div>
            <h3>{tickets.length}</h3>
            <p>Total Tickets</p>
          </div>
        </div>

        <div className="helpdesk-stat-card">
          <div className="helpdesk-stat-icon">
            <AlertCircle size={21} />
          </div>
          <div>
            <h3>{openCount}</h3>
            <p>Open Tickets</p>
          </div>
        </div>

        <div className="helpdesk-stat-card">
          <div className="helpdesk-stat-icon">
            <Clock size={21} />
          </div>
          <div>
            <h3>{progressCount}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="helpdesk-stat-card">
          <div className="helpdesk-stat-icon">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <h3>{resolvedCount}</h3>
            <p>Resolved</p>
          </div>
        </div>

      </div>

      {/* Main Layout */}
      <div className="helpdesk-layout">

        <div className="helpdesk-main">

          {/* Ticket Section */}
          <div className="helpdesk-section">

            <div className="helpdesk-section-header">
              <div>
                <h2>My Support Tickets</h2>
                <p>Track and manage your submitted requests.</p>
              </div>
              <Ticket size={21} />
            </div>

            {/* Search */}
            <div className="helpdesk-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by ticket ID or subject..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* Filters */}
            <div className="helpdesk-filters">
              {["All", "Open", "In Progress", "Resolved"].map(filter => (
                <button
                  key={filter}
                  className={activeFilter === filter ? "active" : ""}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Ticket List */}
            <div className="helpdesk-ticket-list">

              {filteredTickets.length > 0 ? (
                filteredTickets.map(ticket => (
                  <div className="helpdesk-ticket" key={ticket.id}>

                    <div className="helpdesk-ticket-top">
                      <span className="helpdesk-ticket-id">
                        {ticket.id}
                      </span>

                      <span className={`helpdesk-status ${
                        ticket.status.toLowerCase().replace(" ", "-")
                      }`}>
                        {ticket.status}
                      </span>
                    </div>

                    <h3>{ticket.subject}</h3>
                    <p>{ticket.description}</p>

                    <div className="helpdesk-ticket-meta">
                      <span>{ticket.category}</span>
                      <span className={`helpdesk-priority ${
                        ticket.priority.toLowerCase()
                      }`}>
                        {ticket.priority} Priority
                      </span>
                      <span>
                        <CalendarDays size={13} /> {ticket.date}
                      </span>
                    </div>

                    {ticket.reply && (
                      <div className="helpdesk-reply">
                        <MessageCircle size={15} />
                        <div>
                          <strong>Support Response</strong>
                          <p>{ticket.reply}</p>
                        </div>
                      </div>
                    )}

                    <div className="helpdesk-ticket-footer">
                      <span>
                        {ticket.status === "Resolved"
                          ? "Issue completed"
                          : "Awaiting support update"}
                      </span>

                      <button
                        onClick={() => deleteTicket(ticket.id)}
                        title="Delete ticket"
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    </div>

                  </div>
                ))
              ) : (
                <div className="helpdesk-empty">
                  <Ticket size={35} />
                  <h3>No tickets found</h3>
                  <p>Try changing your search or create a new ticket.</p>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Sidebar */}
        <aside className="helpdesk-sidebar">

          <div className="helpdesk-section">
            <div className="helpdesk-section-header">
              <h2>Support Categories</h2>
            </div>

            <div className="helpdesk-category-list">
              <div>
                <Monitor size={18} />
                <span>Technical Support</span>
              </div>
              <div>
                <BookOpen size={18} />
                <span>Academic Assistance</span>
              </div>
              <div>
                <CalendarDays size={18} />
                <span>Event Support</span>
              </div>
              <div>
                <CreditCard size={18} />
                <span>Payment Assistance</span>
              </div>
            </div>
          </div>

          <div className="helpdesk-section">
            <div className="helpdesk-section-header">
              <h2>Frequently Asked Questions</h2>
            </div>

            <div className="helpdesk-faq-list">
              {faqs.map((faq, index) => (
                <div className="helpdesk-faq" key={index}>
                  <button
                    onClick={() =>
                      setExpandedFAQ(
                        expandedFAQ === index ? null : index
                      )
                    }
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={16}
                      className={expandedFAQ === index ? "rotated" : ""}
                    />
                  </button>

                  {expandedFAQ === index && (
                    <p>{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="helpdesk-contact">
            <MessageCircle size={23} />
            <h3>Still need help?</h3>
            <p>Create a support ticket and our team will assist you.</p>
            <button onClick={() => setShowForm(true)}>
              Contact Support
            </button>
          </div>

        </aside>

      </div>

      {/* Create Ticket Modal */}
      {showForm && (
        <div className="helpdesk-modal-overlay">
          <div className="helpdesk-modal">

            <div className="helpdesk-modal-header">
              <div>
                <h2>Create Support Ticket</h2>
                <p>Describe your issue clearly so we can help.</p>
              </div>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createTicket}>

              <label>Issue Subject *</label>
              <input
                type="text"
                placeholder="Enter your issue"
                value={form.subject}
                onChange={e =>
                  setForm({ ...form, subject: e.target.value })
                }
                required
                maxLength={100}
              />

              <label>Category *</label>
              <select
                value={form.category}
                onChange={e =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.map(category => (
                  <option key={category}>{category}</option>
                ))}
              </select>

              <label>Priority *</label>
              <select
                value={form.priority}
                onChange={e =>
                  setForm({ ...form, priority: e.target.value })
                }
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <label>Description *</label>
              <textarea
                rows="5"
                placeholder="Explain your problem in detail..."
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
                required
                maxLength={1000}
              />

              <div className="helpdesk-modal-actions">
                <button
                  type="button"
                  className="helpdesk-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="helpdesk-submit-btn">
                  <Send size={15} /> Submit Ticket
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default HelpDesk;

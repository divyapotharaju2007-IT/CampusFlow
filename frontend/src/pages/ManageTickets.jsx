
import { useState } from "react";
import {
  Search, Ticket, Clock, CheckCircle, AlertCircle,
  Eye, X, Send, User, MessageSquare
} from "lucide-react";

const initialTickets = [
  {
    id: "TKT-1001",
    student: "Rahul Sharma",
    studentId: "IT2024001",
    email: "rahul@gmail.com",
    subject: "Unable to register for Hackathon",
    category: "Event Registration",
    priority: "High",
    status: "Open",
    assignedTo: "Unassigned",
    date: "2027-01-01",
    description: "I am unable to register for the National Coding Hackathon. The registration button is not responding.",
    replies: []
  },
  {
    id: "TKT-1002",
    student: "Priya Reddy",
    studentId: "IT2024002",
    email: "priya@gmail.com",
    subject: "Login problem",
    category: "Technical",
    priority: "Medium",
    status: "In Progress",
    assignedTo: "Support Team",
    date: "2027-01-01",
    description: "I am facing problems logging into my CampusFlow account.",
    replies: [
      { from: "Admin", message: "We are checking your account. Please try again shortly." }
    ]
  },
  {
    id: "TKT-1003",
    student: "Arjun Kumar",
    studentId: "CSE2024003",
    email: "arjun@gmail.com",
    subject: "Club membership request",
    category: "Clubs",
    priority: "Low",
    status: "Resolved",
    assignedTo: "Club Coordinator",
    date: "2026-12-30",
    description: "My request to join the Coding Club is still pending.",
    replies: [
      { from: "Admin", message: "Your membership request has been approved." }
    ]
  },
  {
    id: "TKT-1004",
    student: "Sneha Rao",
    studentId: "ECE2024004",
    email: "sneha@gmail.com",
    subject: "Incorrect event details",
    category: "Event Information",
    priority: "High",
    status: "Open",
    assignedTo: "Unassigned",
    date: "2026-12-31",
    description: "The event date displayed on the website seems incorrect.",
    replies: []
  },
  {
    id: "TKT-1005",
    student: "Kiran Patel",
    studentId: "IT2024005",
    email: "kiran@gmail.com",
    subject: "Certificate not received",
    category: "Certificates",
    priority: "Medium",
    status: "Closed",
    assignedTo: "Support Team",
    date: "2026-12-29",
    description: "I have not received my participation certificate.",
    replies: [
      { from: "Admin", message: "The certificate has been sent to your registered email." }
    ]
  }
];

function ManageTickets() {
  const [tickets, setTickets] = useState(initialTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState("");

  const [assignments] = useState([
    "Unassigned",
    "Support Team",
    "Club Coordinator",
    "Event Coordinator",
    "Technical Team"
  ]);

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch =
      ticket.id.toLowerCase().includes(search.toLowerCase()) ||
      ticket.student.toLowerCase().includes(search.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(search.toLowerCase());

    return (
      matchesSearch &&
      (statusFilter === "All" || ticket.status === statusFilter) &&
      (priorityFilter === "All" || ticket.priority === priorityFilter) &&
      (categoryFilter === "All" || ticket.category === categoryFilter)
    );
  });

  const openCount = tickets.filter(t => t.status === "Open").length;
  const progressCount = tickets.filter(t => t.status === "In Progress").length;
  const resolvedCount = tickets.filter(t =>
    t.status === "Resolved" || t.status === "Closed"
  ).length;
  const highPriority = tickets.filter(t => t.priority === "High").length;

  const updateTicket = (id, changes) => {
    setTickets(prev =>
      prev.map(ticket =>
        ticket.id === id ? { ...ticket, ...changes } : ticket
      )
    );

    setSelectedTicket(prev =>
      prev && prev.id === id ? { ...prev, ...changes } : prev
    );
  };

  const sendReply = () => {
    if (!reply.trim() || !selectedTicket) return;

    const updatedReplies = [
      ...selectedTicket.replies,
      { from: "Admin", message: reply.trim() }
    ];

    updateTicket(selectedTicket.id, {
      replies: updatedReplies,
      status: selectedTicket.status === "Open"
        ? "In Progress"
        : selectedTicket.status
    });

    setReply("");
  };

  const exportCSV = () => {
    const headers = [
      "Ticket ID", "Student", "Student ID", "Email",
      "Subject", "Category", "Priority", "Status",
      "Assigned To", "Date"
    ];

    const rows = filteredTickets.map(t => [
      t.id, t.student, t.studentId, t.email,
      t.subject, t.category, t.priority, t.status,
      t.assignedTo, t.date
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "campusflow-support-tickets.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="manage-tickets-page">

      <div className="tickets-header">
        <div>
          <span className="admin-page-label">ADMINISTRATION / SUPPORT</span>
          <h1>Manage Support Tickets</h1>
          <p>Track student issues, assign support staff and resolve requests.</p>
        </div>

        <button className="ticket-export-btn" onClick={exportCSV}>
          <Ticket size={17} /> Export Tickets
        </button>
      </div>

      <div className="ticket-stats">

        <div className="ticket-stat">
          <div className="ticket-stat-icon purple"><Ticket /></div>
          <div>
            <p>Total Tickets</p>
            <h2>{tickets.length}</h2>
          </div>
        </div>

        <div className="ticket-stat">
          <div className="ticket-stat-icon orange"><AlertCircle /></div>
          <div>
            <p>Open Tickets</p>
            <h2>{openCount}</h2>
          </div>
        </div>

        <div className="ticket-stat">
          <div className="ticket-stat-icon blue"><Clock /></div>
          <div>
            <p>In Progress</p>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="ticket-stat">
          <div className="ticket-stat-icon green"><CheckCircle /></div>
          <div>
            <p>Resolved / Closed</p>
            <h2>{resolvedCount}</h2>
          </div>
        </div>

      </div>

      <div className="ticket-priority-banner">
        <div>
          <AlertCircle size={20} />
          <div>
            <strong>{highPriority} High Priority Tickets</strong>
            <p>Review urgent student issues first.</p>
          </div>
        </div>
        <button onClick={() => setPriorityFilter("High")}>
          View Urgent Tickets
        </button>
      </div>

      <div className="ticket-panel">

        <div className="ticket-toolbar">
          <div>
            <h2>Student Support Requests</h2>
            <p>Review, assign and resolve incoming tickets.</p>
          </div>

          <div className="ticket-search">
            <Search size={17} />
            <input
              placeholder="Search tickets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="ticket-filters">

          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
            <option>Closed</option>
          </select>

          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
            <option value="All">All Priorities</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="All">All Categories</option>
            <option>Event Registration</option>
            <option>Technical</option>
            <option>Clubs</option>
            <option>Event Information</option>
            <option>Certificates</option>
          </select>

          <span>{filteredTickets.length} tickets found</span>
        </div>

        <div className="ticket-table-wrap">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Student</th>
                <th>Subject</th>
                <th>Priority</th>
                <th>Assigned To</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.map(ticket => (
                <tr key={ticket.id}>
                  <td>
                    <strong className="ticket-id">{ticket.id}</strong>
                    <small>{ticket.date}</small>
                  </td>

                  <td>
                    <strong>{ticket.student}</strong>
                    <small>{ticket.studentId}</small>
                  </td>

                  <td>
                    <strong>{ticket.subject}</strong>
                    <small>{ticket.category}</small>
                  </td>

                  <td>
                    <span className={`ticket-priority ${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                  </td>

                  <td>{ticket.assignedTo}</td>

                  <td>
                    <span className={`ticket-status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                      {ticket.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="ticket-view-btn"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <Eye size={15} /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredTickets.length === 0 && (
            <div className="ticket-empty">
              <Ticket size={35} />
              <h3>No tickets found</h3>
              <p>Try changing the search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {selectedTicket && (
        <div
          className="ticket-modal-overlay"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="ticket-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="ticket-modal-header">
              <div>
                <span className="ticket-id">{selectedTicket.id}</span>
                <h2>{selectedTicket.subject}</h2>
              </div>
              <button onClick={() => setSelectedTicket(null)}>
                <X />
              </button>
            </div>

            <div className="ticket-student-info">
              <div className="ticket-student-avatar">
                {selectedTicket.student.charAt(0)}
              </div>
              <div>
                <strong>{selectedTicket.student}</strong>
                <span>{selectedTicket.email}</span>
                <span>{selectedTicket.studentId}</span>
              </div>
            </div>

            <div className="ticket-description">
              <span>STUDENT ISSUE</span>
              <p>{selectedTicket.description}</p>
            </div>

            <div className="ticket-detail-grid">
              <div>
                <span>Category</span>
                <strong>{selectedTicket.category}</strong>
              </div>
              <div>
                <span>Priority</span>
                <strong>{selectedTicket.priority}</strong>
              </div>
              <div>
                <span>Date Submitted</span>
                <strong>{selectedTicket.date}</strong>
              </div>
            </div>

            <div className="ticket-admin-controls">
              <div>
                <label>Update Status</label>
                <select
                  value={selectedTicket.status}
                  onChange={e => updateTicket(selectedTicket.id, {
                    status: e.target.value
                  })}
                >
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Closed</option>
                </select>
              </div>

              <div>
                <label>Assign To</label>
                <select
                  value={selectedTicket.assignedTo}
                  onChange={e => updateTicket(selectedTicket.id, {
                    assignedTo: e.target.value
                  })}
                >
                  {assignments.map(person => (
                    <option key={person}>{person}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="ticket-conversation">
              <h3><MessageSquare size={17} /> Conversation</h3>

              {selectedTicket.replies.length === 0 && (
                <p className="ticket-no-replies">No replies yet. Send the first response.</p>
              )}

              {selectedTicket.replies.map((item, index) => (
                <div className="ticket-reply" key={index}>
                  <div className="ticket-reply-icon">
                    {item.from === "Admin" ? <User size={15} /> : <MessageSquare size={15} />}
                  </div>
                  <div>
                    <strong>{item.from}</strong>
                    <p>{item.message}</p>
                  </div>
                </div>
              ))}
            </div>

            {selectedTicket.status !== "Closed" && (
              <div className="ticket-reply-form">
                <textarea
                  placeholder="Write a response to the student..."
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                />
                <button onClick={sendReply} disabled={!reply.trim()}>
                  <Send size={15} /> Send Response
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageTickets;

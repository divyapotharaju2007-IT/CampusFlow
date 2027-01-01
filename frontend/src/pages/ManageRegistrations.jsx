
import { useState } from "react";
import {
  Search, Users, CheckCircle, Clock, XCircle,
  Download, Check, X, Eye
} from "lucide-react";

const initialRegistrations = [
  {
    id: 1001,
    student: "Rahul Sharma",
    studentId: "IT2024001",
    email: "rahul@gmail.com",
    event: "National Coding Hackathon",
    date: "2027-01-08",
    department: "IT",
    year: "2nd Year",
    status: "Approved"
  },
  {
    id: 1002,
    student: "Priya Reddy",
    studentId: "IT2024002",
    email: "priya@gmail.com",
    event: "AI & Machine Learning Workshop",
    date: "2027-01-12",
    department: "IT",
    year: "2nd Year",
    status: "Pending"
  },
  {
    id: 1003,
    student: "Arjun Kumar",
    studentId: "CSE2024010",
    email: "arjun@gmail.com",
    event: "National Coding Hackathon",
    date: "2027-01-08",
    department: "CSE",
    year: "3rd Year",
    status: "Approved"
  },
  {
    id: 1004,
    student: "Sneha Rao",
    studentId: "ECE2024015",
    email: "sneha@gmail.com",
    event: "Annual Cultural Fest",
    date: "2027-01-18",
    department: "ECE",
    year: "2nd Year",
    status: "Rejected"
  },
  {
    id: 1005,
    student: "Kiran Patel",
    studentId: "IT2024020",
    email: "kiran@gmail.com",
    event: "AI & Machine Learning Workshop",
    date: "2027-01-12",
    department: "IT",
    year: "1st Year",
    status: "Pending"
  },
  {
    id: 1006,
    student: "Ananya Singh",
    studentId: "CSE2024025",
    email: "ananya@gmail.com",
    event: "Annual Cultural Fest",
    date: "2027-01-18",
    department: "CSE",
    year: "3rd Year",
    status: "Approved"
  }
];

function ManageRegistrations() {
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [eventFilter, setEventFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const events = [...new Set(registrations.map(r => r.event))];

  const filtered = registrations.filter((r) => {
    const matchesSearch =
      r.student.toLowerCase().includes(search.toLowerCase()) ||
      r.studentId.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || r.status === statusFilter;

    const matchesEvent =
      eventFilter === "All" || r.event === eventFilter;

    return matchesSearch && matchesStatus && matchesEvent;
  });

  const updateStatus = (id, status) => {
    setRegistrations(prev =>
      prev.map(r => r.id === id ? { ...r, status } : r)
    );
    setSelected(null);
  };

  const exportCSV = () => {
    const headers = [
      "Registration ID", "Student", "Student ID",
      "Email", "Event", "Date", "Department", "Year", "Status"
    ];

    const rows = filtered.map(r => [
      r.id, r.student, r.studentId, r.email,
      r.event, r.date, r.department, r.year, r.status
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
    link.download = "campusflow-registrations.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const approved = registrations.filter(r => r.status === "Approved").length;
  const pending = registrations.filter(r => r.status === "Pending").length;
  const rejected = registrations.filter(r => r.status === "Rejected").length;

  return (
    <div className="registrations-page">

      <div className="registrations-header">
        <div>
          <span className="admin-page-label">ADMINISTRATION / REGISTRATIONS</span>
          <h1>Manage Registrations</h1>
          <p>Review applications and manage student event participation.</p>
        </div>

        <button className="registration-export" onClick={exportCSV}>
          <Download size={17} /> Export CSV
        </button>
      </div>

      <div className="registration-stats">
        <div className="registration-stat">
          <div className="registration-stat-icon purple"><Users /></div>
          <div><p>Total Registrations</p><h2>{registrations.length}</h2></div>
        </div>

        <div className="registration-stat">
          <div className="registration-stat-icon green"><CheckCircle /></div>
          <div><p>Approved</p><h2>{approved}</h2></div>
        </div>

        <div className="registration-stat">
          <div className="registration-stat-icon orange"><Clock /></div>
          <div><p>Pending</p><h2>{pending}</h2></div>
        </div>

        <div className="registration-stat">
          <div className="registration-stat-icon red"><XCircle /></div>
          <div><p>Rejected</p><h2>{rejected}</h2></div>
        </div>
      </div>

      <div className="registration-panel">

        <div className="registration-toolbar">
          <div>
            <h2>Student Applications</h2>
            <p>Review and update registration requests.</p>
          </div>

          <div className="registration-search">
            <Search size={17} />
            <input
              placeholder="Search student, ID or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="registration-filters">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select value={eventFilter} onChange={e => setEventFilter(e.target.value)}>
            <option value="All">All Events</option>
            {events.map(event => (
              <option key={event} value={event}>{event}</option>
            ))}
          </select>

          <span className="registration-result-count">
            {filtered.length} records found
          </span>
        </div>

        <div className="registration-table-wrap">
          <table className="registration-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Event</th>
                <th>Department</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(r => (
                <tr key={r.id}>
                  <td>
                    <div className="registration-student">
                      <div className="registration-avatar">
                        {r.student.charAt(0)}
                      </div>
                      <div>
                        <strong>{r.student}</strong>
                        <span>{r.studentId}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <strong className="registration-event-name">{r.event}</strong>
                  </td>

                  <td>
                    <span>{r.department}</span>
                    <small className="registration-year">{r.year}</small>
                  </td>

                  <td>{r.date}</td>

                  <td>
                    <span className={`registration-status ${r.status.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>

                  <td>
                    <div className="registration-actions">
                      <button
                        className="registration-view"
                        title="View details"
                        onClick={() => setSelected(r)}
                      >
                        <Eye size={15} />
                      </button>

                      {r.status !== "Approved" && (
                        <button
                          className="registration-approve"
                          title="Approve"
                          onClick={() => updateStatus(r.id, "Approved")}
                        >
                          <Check size={15} />
                        </button>
                      )}

                      {r.status !== "Rejected" && (
                        <button
                          className="registration-reject"
                          title="Reject"
                          onClick={() => updateStatus(r.id, "Rejected")}
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="registration-empty">
              <Users size={35} />
              <h3>No registrations found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="registration-overlay" onClick={() => setSelected(null)}>
          <div className="registration-modal" onClick={e => e.stopPropagation()}>
            <div className="registration-modal-header">
              <h2>Registration Details</h2>
              <button onClick={() => setSelected(null)}><X /></button>
            </div>

            <div className="registration-detail-avatar">
              {selected.student.charAt(0)}
            </div>

            <h3>{selected.student}</h3>
            <p className="registration-detail-subtitle">{selected.studentId}</p>

            <div className="registration-detail-row">
              <span>Email</span><strong>{selected.email}</strong>
            </div>
            <div className="registration-detail-row">
              <span>Event</span><strong>{selected.event}</strong>
            </div>
            <div className="registration-detail-row">
              <span>Department</span><strong>{selected.department}</strong>
            </div>
            <div className="registration-detail-row">
              <span>Year</span><strong>{selected.year}</strong>
            </div>
            <div className="registration-detail-row">
              <span>Event Date</span><strong>{selected.date}</strong>
            </div>
            <div className="registration-detail-row">
              <span>Status</span><strong>{selected.status}</strong>
            </div>

            {selected.status === "Pending" && (
              <div className="registration-modal-actions">
                <button onClick={() => updateStatus(selected.id, "Rejected")}>
                  Reject
                </button>
                <button onClick={() => updateStatus(selected.id, "Approved")}>
                  Approve
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default ManageRegistrations;

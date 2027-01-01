import { useEffect, useState } from "react";
import {
  Search,
  Users,
  Trash2,
  GraduationCap,
  Mail,
  Phone,
  RefreshCw
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/students";

function ManageStudents() {
  const { token } = useAuth();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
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
        throw new Error(data.message || "Failed to fetch students");
      }

      setStudents(data.students || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  const deleteStudent = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete student");
      }

      setStudents((prev) =>
        prev.filter((student) => student._id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const departments = [
    "All",
    ...new Set(students.map((student) => student.department))
  ];

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      student.fullName?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      student.studentId?.toLowerCase().includes(searchText);

    const matchesDepartment =
      department === "All" || student.department === department;

    return matchesSearch && matchesDepartment;
  });

  return (
    <div className="manage-students-page">
      <div className="events-header">
        <div>
          <p className="events-eyebrow">ADMINISTRATION</p>
          <h1>Manage Students</h1>
          <p>View and manage registered campus students.</p>
        </div>

        <div className="events-header-stat">
          <Users size={22} />
          <div>
            <h2>{students.length}</h2>
            <span>Total Students</span>
          </div>
        </div>
      </div>

      <div className="manage-students-toolbar">
        <div className="manage-students-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search name, email or student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          {departments.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All Departments" : item}
            </option>
          ))}
        </select>

        <button onClick={fetchStudents} className="manage-students-refresh">
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <p className="manage-event-error">{error}</p>}

      {loading ? (
        <p>Loading students...</p>
      ) : filteredStudents.length === 0 ? (
        <div className="events-empty">
          <Users size={35} />
          <h3>No students found</h3>
          <p>Try changing your search or department filter.</p>
        </div>
      ) : (
        <div className="manage-students-grid">
          {filteredStudents.map((student) => (
            <div className="manage-student-card" key={student._id}>
              <div className="manage-student-card-header">
                <div className="manage-student-avatar">
                  <GraduationCap size={23} />
                </div>

                <button
                  className="manage-student-delete"
                  onClick={() => deleteStudent(student._id)}
                  title="Delete student"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <h3>{student.fullName}</h3>
              <p className="manage-student-id">{student.studentId}</p>

              <div className="manage-student-info">
                <span>
                  <Mail size={15} />
                  {student.email}
                </span>

                <span>
                  <Phone size={15} />
                  {student.phone}
                </span>
              </div>

              <div className="manage-student-footer">
                <span>{student.department}</span>
                <span>{student.year}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageStudents;

import { useState, useEffect, useCallback } from "react";
import {
  Users, Plus, Search, Edit, Trash2, X,
  Code, Palette, Trophy, Music, Cpu,
  Eye, ToggleLeft, ToggleRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/clubs";

const emptyForm = {
  name: "",
  category: "Technical",
  coordinator: "",
  description: "",
  email: "",
  active: true
};

const categoryIcons = {
  Technical: Code,
  Creative: Palette,
  Sports: Trophy,
  Cultural: Music
};

function ManageClubs() {
  const { token } = useAuth();

  const [clubs, setClubs] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedClub, setSelectedClub] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const categories = ["All", "Technical", "Creative", "Sports", "Cultural"];

  const fetchClubs = useCallback(async () => {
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
        throw new Error(data.message || "Failed to fetch clubs");
      }

      const formattedClubs = (data.clubs || []).map((club) => ({
        ...club,
        id: club._id,
        members: typeof club.members === "number"
          ? club.members
          : Array.isArray(club.members)
            ? club.members.length
            : 0
      }));

      setClubs(formattedClubs);
    } catch (err) {
      setError(err.message || "Unable to load clubs");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchClubs();
    } else {
      setLoading(false);
      setError("Please log in to manage clubs.");
    }
  }, [token, fetchClubs]);

  const filteredClubs = clubs.filter((club) => {
    const matchesSearch =
      club.name.toLowerCase().includes(search.toLowerCase()) ||
      club.coordinator.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filter === "All" || club.category === filter;

    return matchesSearch && matchesCategory;
  });

  const activeClubs = clubs.filter((club) => club.active).length;

  const totalMembers = clubs.reduce(
    (total, club) => total + Number(club.members || 0),
    0
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEditModal = (club) => {
    setEditingId(club.id);
    setForm({
      name: club.name,
      category: club.category,
      coordinator: club.coordinator,
      email: club.email,
      description: club.description || "",
      active: club.active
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.coordinator.trim() ||
      !form.email.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save club");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchClubs();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const deleteClub = async (id) => {
    if (!window.confirm("Are you sure you want to delete this club?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete club");
      }

      setSelectedClub(null);
      await fetchClubs();
    } catch (err) {
      setError(err.message || "Unable to delete club");
    }
  };

  const toggleStatus = async (club) => {
    try {
      const response = await fetch(`${API_URL}/${club.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          active: !club.active
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update club status");
      }

      await fetchClubs();
    } catch (err) {
      setError(err.message || "Unable to update club status");
    }
  };

  return (
    <div className="manage-clubs-page">

      <div className="manage-clubs-header">
        <div>
          <span className="manage-clubs-label">ADMINISTRATION / CLUBS</span>
          <h1>Manage Clubs</h1>
          <p>Manage campus communities, coordinators and memberships.</p>
        </div>

        <button className="add-club-btn" onClick={openAddModal}>
          <Plus size={18} /> Add New Club
        </button>
      </div>

      <div className="club-admin-stats">
        <div className="club-admin-stat">
          <div className="club-admin-stat-icon purple"><Users /></div>
          <div>
            <p>Total Clubs</p>
            <h2>{clubs.length}</h2>
          </div>
        </div>

        <div className="club-admin-stat">
          <div className="club-admin-stat-icon green"><ToggleRight /></div>
          <div>
            <p>Active Clubs</p>
            <h2>{activeClubs}</h2>
          </div>
        </div>

        <div className="club-admin-stat">
          <div className="club-admin-stat-icon blue"><Users /></div>
          <div>
            <p>Total Members</p>
            <h2>{totalMembers}</h2>
          </div>
        </div>
      </div>

      <div className="club-management-panel">

        <div className="club-management-toolbar">
          <div>
            <h2>Campus Communities</h2>
            <p>View and manage all registered clubs.</p>
          </div>

          <div className="club-search">
            <Search size={17} />
            <input
              placeholder="Search clubs or coordinators..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="club-filter-tabs">
          {categories.map((category) => (
            <button
              key={category}
              className={filter === category ? "club-filter-active" : ""}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {error && <p className="club-form-error">{error}</p>}

        {loading ? (
          <div className="club-no-results">
            <p>Loading clubs...</p>
          </div>
        ) : (
          <div className="club-admin-grid">
            {filteredClubs.map((club) => {
              const Icon = categoryIcons[club.category] || Cpu;

              return (
                <div className="club-admin-card" key={club.id}>

                  <div className="club-admin-card-top">
                    <div className="club-admin-icon">
                      <Icon size={25} />
                    </div>

                    <span className={club.active ? "club-status active" : "club-status inactive"}>
                      {club.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <span className="club-admin-category">{club.category}</span>
                  <h3>{club.name}</h3>
                  <p className="club-admin-description">{club.description}</p>

                  <div className="club-admin-info">
                    <div>
                      <span>Coordinator</span>
                      <strong>{club.coordinator}</strong>
                    </div>
                    <div>
                      <span>Members</span>
                      <strong>{club.members} Students</strong>
                    </div>
                  </div>

                  <div className="club-admin-actions">
                    <button
                      className="club-view-btn"
                      onClick={() => setSelectedClub(club)}
                      title="View details"
                    >
                      <Eye size={15} /> View
                    </button>

                    <button
                      className="club-edit-btn"
                      onClick={() => openEditModal(club)}
                      title="Edit club"
                    >
                      <Edit size={15} /> Edit
                    </button>

                    <button
                      className="club-delete-btn"
                      onClick={() => deleteClub(club.id)}
                      title="Delete club"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <button
                    className="club-toggle-btn"
                    onClick={() => toggleStatus(club)}
                  >
                    {club.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    {club.active ? "Deactivate Club" : "Activate Club"}
                  </button>

                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredClubs.length === 0 && (
          <div className="club-no-results">
            <Users size={35} />
            <h3>No clubs found</h3>
            <p>Try changing your search or category, or create a new club.</p>
          </div>
        )}

      </div>

      {showModal && (
        <div className="club-modal-overlay">
          <div className="club-modal">

            <div className="club-modal-header">
              <div>
                <h2>{editingId ? "Edit Club" : "Create New Club"}</h2>
                <p>Enter the club information below.</p>
              </div>

              <button onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Club Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter club name"
                required
              />

              <label>Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Technical</option>
                <option>Creative</option>
                <option>Sports</option>
                <option>Cultural</option>
              </select>

              <label>Coordinator Name *</label>
              <input
                name="coordinator"
                value={form.coordinator}
                onChange={handleChange}
                placeholder="Enter coordinator name"
                required
              />

              <label>Coordinator Email *</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the club..."
                rows="3"
              />

              <label className="club-active-checkbox">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm({ ...form, active: e.target.checked })
                  }
                />
                Club is active
              </label>

              <p>
                Member count is updated automatically when students join or leave this club.
              </p>

              {error && <p className="club-form-error">{error}</p>}

              <div className="club-modal-actions">
                <button
                  type="button"
                  className="club-modal-cancel"
                  onClick={() => {
                    setShowModal(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="club-modal-save"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Club"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {selectedClub && (
        <div
          className="club-modal-overlay"
          onClick={() => setSelectedClub(null)}
        >
          <div
            className="club-modal club-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="club-modal-header">
              <div>
                <span className="club-admin-category">{selectedClub.category}</span>
                <h2>{selectedClub.name}</h2>
              </div>
              <button onClick={() => setSelectedClub(null)}>
                <X />
              </button>
            </div>

            <p>{selectedClub.description}</p>

            <div className="club-detail-row">
              <span>Coordinator</span>
              <strong>{selectedClub.coordinator}</strong>
            </div>

            <div className="club-detail-row">
              <span>Contact Email</span>
              <strong>{selectedClub.email}</strong>
            </div>

            <div className="club-detail-row">
              <span>Total Members</span>
              <strong>{selectedClub.members}</strong>
            </div>

            <div className="club-detail-row">
              <span>Status</span>
              <strong>{selectedClub.active ? "Active" : "Inactive"}</strong>
            </div>

            <button
              className="club-modal-save club-detail-close"
              onClick={() => setSelectedClub(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default ManageClubs;

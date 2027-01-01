
import { useState, useEffect, useCallback } from "react";
import {
  Search, Users, ArrowRight, Sparkles, Code2,
  Palette, Trophy, Camera, Music, Cpu, X,
  CheckCircle2, MapPin
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api/clubs";

const categories = [
  "All Clubs",
  "Technical",
  "Creative",
  "Sports",
  "Cultural"
];

const categoryImages = {
  Technical: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
  Creative: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800",
  Sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",
  Cultural: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800"
};

const categoryIcons = {
  Technical: Code2,
  Creative: Palette,
  Sports: Trophy,
  Cultural: Music
};

function Clubs() {
  const { token } = useAuth();

  const [clubData, setClubData] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Clubs");
  const [selectedClub, setSelectedClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joiningId, setJoiningId] = useState(null);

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
        throw new Error(data.message || "Unable to load clubs");
      }

      const formattedClubs = (data.clubs || [])
        .filter((club) => club.active)
        .map((club) => ({
          ...club,
          id: club._id,
          members: typeof club.members === "number"
            ? club.members
            : Array.isArray(club.members)
              ? club.members.length
              : 0,
          image: categoryImages[club.category],
          icon: categoryIcons[club.category] || Cpu,
          joined: club.isMember || false,
          activities: club.activities || []
        }));

      setClubData(formattedClubs);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchClubs();
    } else {
      setLoading(false);
      setError("Please log in to view clubs.");
    }
  }, [token, fetchClubs]);

  const toggleJoin = async (club) => {
    try {
      setJoiningId(club.id);
      setError("");

      const response = await fetch(
        `${API_URL}/${club.id}/join`,
        {
          method: club.joined ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update membership");
      }

      await fetchClubs();

      if (selectedClub?.id === club.id) {
        setSelectedClub((prev) =>
          prev
            ? {
                ...prev,
                joined: !club.joined,
                members:
                  typeof data.members === "number"
                    ? data.members
                    : Math.max(0, prev.members + (club.joined ? -1 : 1))
              }
            : prev
        );
      }
    } catch (err) {
      setError(err.message || "Unable to update membership");
    } finally {
      setJoiningId(null);
    }
  };

  const filteredClubs = clubData.filter((club) => {
    const matchesSearch =
      club.name.toLowerCase().includes(search.toLowerCase()) ||
      club.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All Clubs" || club.category === category;

    return matchesSearch && matchesCategory;
  });

  const joinedCount = clubData.filter((club) => club.joined).length;

  return (
    <div className="clubs-page">

      <div className="clubs-header">
        <div>
          <span className="clubs-eyebrow">
            <Sparkles size={15} /> CAMPUS COMMUNITIES
          </span>
          <h1>Find Your Community</h1>
          <p>Discover your interests, meet like-minded students and grow together.</p>
        </div>

        <div className="clubs-header-stat">
          <Users size={23} />
          <div>
            <strong>{clubData.length}</strong>
            <span>Active Clubs</span>
          </div>
        </div>
      </div>

      <section className="clubs-banner">
        <div>
          <span>BE PART OF SOMETHING BIGGER</span>
          <h2>Your interests. Your people. Your campus.</h2>
          <p>Explore communities that help you learn, create and connect.</p>
        </div>
        <div className="clubs-banner-icon">
          <Users size={55} />
        </div>
      </section>

      <div className="clubs-toolbar">
        <div>
          <h2>Explore Clubs</h2>
          <p>Find the community that matches your passion.</p>
        </div>

        <div className="clubs-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search clubs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="clubs-categories">
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "club-category-active" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="clubs-results">
        Showing <strong>{filteredClubs.length}</strong> clubs
        {" "} · You joined <strong>{joinedCount}</strong>
      </div>

      {error && <p className="club-form-error">{error}</p>}

      {loading ? (
        <div className="clubs-empty">
          <p>Loading clubs...</p>
        </div>
      ) : (
        <div className="clubs-grid">
          {filteredClubs.map((club) => {
            const Icon = club.icon;
            const isJoined = club.joined;

            return (
              <article className="club-card" key={club.id}>

                <div className="club-image">
                  <img src={club.image} alt={club.name} />
                  <span className="club-category-tag">{club.category}</span>
                </div>

                <div className="club-content">

                  <div className="club-title-row">
                    <div className="club-icon">
                      <Icon size={21} />
                    </div>
                    <span className="club-members">
                      <Users size={14} /> {club.members}
                    </span>
                  </div>

                  <h3>{club.name}</h3>

                  <p className="club-description">
                    {club.description}
                  </p>

                  <div className="club-card-footer">
                    <button
                      className={`club-join-btn ${isJoined ? "joined" : ""}`}
                      onClick={() => toggleJoin(club)}
                      disabled={joiningId === club.id}
                    >
                      {joiningId === club.id ? (
                        "Please wait..."
                      ) : isJoined ? (
                        <>
                          <CheckCircle2 size={16} /> Joined
                        </>
                      ) : (
                        <>
                          Join Club <ArrowRight size={16} />
                        </>
                      )}
                    </button>

                    <button
                      className="club-details-btn"
                      onClick={() => setSelectedClub(club)}
                    >
                      Details
                    </button>
                  </div>

                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && filteredClubs.length === 0 && (
        <div className="clubs-empty">
          <Search size={32} />
          <h3>No clubs found</h3>
          <p>Try searching for another club or category.</p>
        </div>
      )}

      {selectedClub && (
        <div
          className="club-modal-backdrop"
          onClick={() => setSelectedClub(null)}
        >
          <div
            className="club-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="club-modal-close"
              onClick={() => setSelectedClub(null)}
            >
              <X size={20} />
            </button>

            <img src={selectedClub.image} alt={selectedClub.name} />

            <div className="club-modal-content">
              <span className="club-category-tag">
                {selectedClub.category}
              </span>

              <h2>{selectedClub.name}</h2>
              <p>{selectedClub.description}</p>

              <div className="club-modal-info">
                <span>
                  <Users size={17} /> {selectedClub.members} members
                </span>
                <span>
                  <MapPin size={17} /> Campus Community
                </span>
              </div>

              <h3>Club Coordinator</h3>
              <p>{selectedClub.coordinator}</p>

              <h3>Club Activities</h3>
              {selectedClub.activities.length > 0 ? (
                <ul>
                  {selectedClub.activities.map((activity) => (
                    <li key={activity}>{activity}</li>
                  ))}
                </ul>
              ) : (
                <p>Activities will be announced by the coordinator.</p>
              )}

              <button
                className={`club-join-btn ${
                  selectedClub.joined ? "joined" : ""
                }`}
                onClick={() => toggleJoin(selectedClub)}
                disabled={joiningId === selectedClub.id}
              >
                {joiningId === selectedClub.id
                  ? "Please wait..."
                  : selectedClub.joined
                    ? "Leave Club"
                    : "Join This Club"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Clubs;

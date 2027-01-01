
import { useState, useEffect } from "react";
import {
  User, Bell, Shield, Lock, Palette, Globe,
  Save, Camera, Eye, EyeOff, Mail, Phone,
  GraduationCap, Building2, CheckCircle2,
  Smartphone, Monitor, LogOut, RotateCcw
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Settings() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");
  const [savedMessage, setSavedMessage] = useState("");

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("campusProfile");
    return saved ? JSON.parse(saved) : {
      name: "",
      email: user?.email || "",
      phone: "",
      studentId: "",
      department: "Information Technology",
      year: "2nd Year",
      bio: ""
    };
  });

  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem("campusPreferences");
    return saved ? JSON.parse(saved) : {
      emailNotifications: true,
      eventReminders: true,
      announcementAlerts: true,
      clubUpdates: false,
      ticketUpdates: true,
      weeklySummary: false
    };
  });

  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPasswords, setShowPasswords] = useState(false);

  const [privacy, setPrivacy] = useState(() => {
    const saved = localStorage.getItem("campusPrivacy");
    return saved ? JSON.parse(saved) : {
      showEmail: false,
      showPhone: false,
      profileVisibility: true
    };
  });

  useEffect(() => {
    localStorage.setItem("campusProfile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("campusPreferences", JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem("campusPrivacy", JSON.stringify(privacy));
  }, [privacy]);

  const showSaved = () => {
    setSavedMessage("Your settings have been saved successfully.");
    setTimeout(() => setSavedMessage(""), 2500);
  };

  const saveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem("campusProfile", JSON.stringify(profile));
    showSaved();
  };

  const savePreferences = () => {
    localStorage.setItem("campusPreferences", JSON.stringify(preferences));
    showSaved();
  };

  const savePrivacy = () => {
    localStorage.setItem("campusPrivacy", JSON.stringify(privacy));
    showSaved();
  };

  const updatePassword = (e) => {
    e.preventDefault();

    if (!security.currentPassword || !security.newPassword || !security.confirmPassword) {
      alert("Please fill all password fields.");
      return;
    }

    if (security.newPassword.length < 8) {
      alert("New password must contain at least 8 characters.");
      return;
    }

    if (security.newPassword !== security.confirmPassword) {
      alert("New passwords do not match.");
      return;
    }

    alert("Password update requires backend authentication. This demo does not change your login password.");

    setSecurity({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy", icon: Shield },
    { id: "security", label: "Security", icon: Lock },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "campus", label: "Campus Information", icon: Building2 }
  ];

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`settings-toggle ${checked ? "enabled" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );

  const updatePreference = (key, value) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const updatePrivacy = (key, value) => {
    setPrivacy(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="settings-page">

      {/* Header */}
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">ACCOUNT CONTROL CENTER</span>
          <h1>Settings</h1>
          <p>Manage your account, preferences and security.</p>
        </div>
        <div className="settings-header-icon">
          <Lock size={23} />
        </div>
      </div>

      {savedMessage && (
        <div className="settings-success">
          <CheckCircle2 size={18} />
          {savedMessage}
        </div>
      )}

      <div className="settings-layout">

        {/* Sidebar */}
        <aside className="settings-sidebar">

          <div className="settings-user-card">
            <div className="settings-avatar">
              <User size={26} />
            </div>
            <h3>{profile.name || "CampusFlow Student"}</h3>
            <p>{profile.email || user?.email || "Student Account"}</p>
            <span>Student Account</span>
          </div>

          <nav className="settings-tabs">
            {tabs.map(tab => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  className={activeTab === tab.id ? "active" : ""}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

        </aside>

        {/* Main Settings Content */}
        <main className="settings-main">

          {/* Profile */}
          {activeTab === "profile" && (
            <section className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <h2>Personal Information</h2>
                  <p>Update your personal and academic details.</p>
                </div>
                <User size={22} />
              </div>

              <form onSubmit={saveProfile}>

                <div className="settings-profile-photo">
                  <div className="settings-large-avatar">
                    <User size={34} />
                  </div>
                  <div>
                    <h3>Profile Information</h3>
                    <p>Manage the information associated with your account.</p>
                  </div>
                </div>

                <div className="settings-form-grid">

                  <div className="settings-field">
                    <label>Full Name</label>
                    <input
                      value={profile.name}
                      onChange={e => setProfile({
                        ...profile,
                        name: e.target.value
                      })}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="settings-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={e => setProfile({
                        ...profile,
                        email: e.target.value
                      })}
                      placeholder="Enter email address"
                    />
                  </div>

                  <div className="settings-field">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={e => setProfile({
                        ...profile,
                        phone: e.target.value
                      })}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="settings-field">
                    <label>Student ID / Roll Number</label>
                    <input
                      value={profile.studentId}
                      onChange={e => setProfile({
                        ...profile,
                        studentId: e.target.value
                      })}
                      placeholder="Enter student ID"
                    />
                  </div>

                  <div className="settings-field">
                    <label>Department</label>
                    <select
                      value={profile.department}
                      onChange={e => setProfile({
                        ...profile,
                        department: e.target.value
                      })}
                    >
                      <option>Information Technology</option>
                      <option>Computer Science</option>
                      <option>Electronics and Communication</option>
                      <option>Electrical Engineering</option>
                      <option>Mechanical Engineering</option>
                      <option>Civil Engineering</option>
                    </select>
                  </div>

                  <div className="settings-field">
                    <label>Year of Study</label>
                    <select
                      value={profile.year}
                      onChange={e => setProfile({
                        ...profile,
                        year: e.target.value
                      })}
                    >
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                    </select>
                  </div>

                  <div className="settings-field full">
                    <label>About Me</label>
                    <textarea
                      rows="4"
                      maxLength={300}
                      value={profile.bio}
                      onChange={e => setProfile({
                        ...profile,
                        bio: e.target.value
                      })}
                      placeholder="Write something about yourself..."
                    />
                    <small>{profile.bio.length}/300 characters</small>
                  </div>

                </div>

                <button className="settings-save-btn" type="submit">
                  <Save size={16} /> Save Profile
                </button>

              </form>
            </section>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <section className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <h2>Notification Preferences</h2>
                  <p>Choose which campus updates you want to receive.</p>
                </div>
                <Bell size={22} />
              </div>

              <div className="settings-options">

                {[
                  ["emailNotifications", "Email Notifications", "Receive important updates through email."],
                  ["eventReminders", "Event Reminders", "Get reminders about upcoming campus events."],
                  ["announcementAlerts", "Announcements", "Stay informed about college announcements."],
                  ["clubUpdates", "Club Activities", "Receive updates from your joined clubs."],
                  ["ticketUpdates", "Support Ticket Updates", "Know when your help desk tickets are updated."],
                  ["weeklySummary", "Weekly Summary", "Receive a weekly summary of campus activities."]
                ].map(([key, title, description]) => (
                  <div className="settings-option" key={key}>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                    <Toggle
                      checked={preferences[key]}
                      onChange={value => updatePreference(key, value)}
                    />
                  </div>
                ))}

              </div>

              <button className="settings-save-btn" onClick={savePreferences}>
                <Save size={16} /> Save Preferences
              </button>
            </section>
          )}

          {/* Privacy */}
          {activeTab === "privacy" && (
            <section className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <h2>Privacy Controls</h2>
                  <p>Manage what other students can see on your profile.</p>
                </div>
                <Shield size={22} />
              </div>

              <div className="settings-options">

                <div className="settings-option">
                  <div>
                    <h3>Profile Visibility</h3>
                    <p>Allow other campus members to view your profile.</p>
                  </div>
                  <Toggle
                    checked={privacy.profileVisibility}
                    onChange={value => updatePrivacy("profileVisibility", value)}
                  />
                </div>

                <div className="settings-option">
                  <div>
                    <h3>Show Email Address</h3>
                    <p>Allow other students to view your email address.</p>
                  </div>
                  <Toggle
                    checked={privacy.showEmail}
                    onChange={value => updatePrivacy("showEmail", value)}
                  />
                </div>

                <div className="settings-option">
                  <div>
                    <h3>Show Phone Number</h3>
                    <p>Allow other students to view your phone number.</p>
                  </div>
                  <Toggle
                    checked={privacy.showPhone}
                    onChange={value => updatePrivacy("showPhone", value)}
                  />
                </div>

              </div>

              <button className="settings-save-btn" onClick={savePrivacy}>
                <Save size={16} /> Save Privacy Settings
              </button>
            </section>
          )}

          {/* Security */}
          {activeTab === "security" && (
            <section className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <h2>Account Security</h2>
                  <p>Manage your password and account protection.</p>
                </div>
                <Shield size={22} />
              </div>

              <form onSubmit={updatePassword}>

                {[
                  ["currentPassword", "Current Password"],
                  ["newPassword", "New Password"],
                  ["confirmPassword", "Confirm New Password"]
                ].map(([key, label]) => (
                  <div className="settings-field settings-password-field" key={key}>
                    <label>{label}</label>
                    <div className="settings-password-input">
                      <input
                        type={showPasswords ? "text" : "password"}
                        value={security[key]}
                        onChange={e => setSecurity({
                          ...security,
                          [key]: e.target.value
                        })}
                        placeholder={`Enter ${label.toLowerCase()}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="settings-security-note">
                  <Shield size={19} />
                  <div>
                    <strong>Security reminder</strong>
                    <p>Use a strong password with letters, numbers and special characters.</p>
                  </div>
                </div>

                <button className="settings-save-btn" type="submit">
                  <Lock size={16} /> Update Password
                </button>

              </form>

              <div className="settings-logout-section">
                <div>
                  <h3>Sign out of your account</h3>
                  <p>End your current CampusFlow session.</p>
                </div>
                <button onClick={logout}>
                  <LogOut size={16} /> Logout
                </button>
              </div>

            </section>
          )}

          {/* Appearance */}
          {activeTab === "appearance" && (
            <section className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <h2>Appearance</h2>
                  <p>Customize your CampusFlow experience.</p>
                </div>
                <Palette size={22} />
              </div>

              <div className="settings-theme-preview">
                <div className="settings-theme-color">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div>
                  <h3>CampusFlow Dark Theme</h3>
                  <p>Premium burgundy and rose interface.</p>
                  <span className="settings-theme-badge">
                    <CheckCircle2 size={13} /> Active Theme
                  </span>
                </div>
              </div>

              <div className="settings-option">
                <div>
                  <h3>Dark Appearance</h3>
                  <p>Keep the CampusFlow interface in dark mode.</p>
                </div>
                <span className="settings-theme-badge">Enabled</span>
              </div>

              <div className="settings-option">
                <div>
                  <h3>Interface Density</h3>
                  <p>Current layout uses comfortable spacing.</p>
                </div>
                <span className="settings-theme-badge">Comfortable</span>
              </div>

            </section>
          )}

          {/* Campus Information */}
          {activeTab === "campus" && (
            <section className="settings-panel">
              <div className="settings-panel-header">
                <div>
                  <h2>Campus Information</h2>
                  <p>College details associated with CampusFlow.</p>
                </div>
                <Building2 size={22} />
              </div>

              <div className="settings-campus-card">
                <div className="settings-campus-icon">
                  <GraduationCap size={30} />
                </div>
                <div>
                  <h3>IARE College</h3>
                  <p>Institute of Aeronautical Engineering</p>
                  <span>Department of Information Technology</span>
                </div>
              </div>

              <div className="settings-campus-details">
                <div>
                  <Building2 size={17} />
                  <span>Institution</span>
                  <strong>IARE College</strong>
                </div>
                <div>
                  <GraduationCap size={17} />
                  <span>Academic System</span>
                  <strong>B.Tech</strong>
                </div>
                <div>
                  <Globe size={17} />
                  <span>Platform</span>
                  <strong>CampusFlow</strong>
                </div>
                <div>
                  <Mail size={17} />
                  <span>Account Email</span>
                  <strong>{user?.email || profile.email || "Not available"}</strong>
                </div>
              </div>

              <p className="settings-campus-note">
                Campus information is managed by the institution administrator.
              </p>
            </section>
          )}

        </main>
      </div>
    </div>
  );
}

export default Settings;


import { useState } from "react";
import {
  Shield, User, Bell, Lock, Settings,
  Users, Save, Database, Wrench
} from "lucide-react";

function AdminSettings() {
  const [activeTab, setActiveTab] = useState("General");

  const [settings, setSettings] = useState({
    collegeName: "Institute of Aeronautical Engineering",
    portalName: "CampusFlow",
    adminEmail: "admin@campusflow.com",
    supportEmail: "support@campusflow.com",
    emailAlerts: true,
    registrationAlerts: true,
    announcementAlerts: true,
    maintenanceMode: false,
    studentRegistration: true,
    adminApproval: true
  });

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = () => {
    localStorage.setItem("campusAdminSettings", JSON.stringify(settings));
    alert("Admin settings saved successfully!");
  };

  const tabs = [
    { name: "General", icon: Settings },
    { name: "Security", icon: Shield },
    { name: "Permissions", icon: Users },
    { name: "Notifications", icon: Bell },
    { name: "System", icon: Database }
  ];

  const Toggle = ({ label, description, setting }) => (
    <div className="admin-setting-toggle">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        type="button"
        className={`admin-switch ${settings[setting] ? "active" : ""}`}
        onClick={() => updateSetting(setting, !settings[setting])}
        aria-label={`Toggle ${label}`}
        aria-pressed={settings[setting]}
      >
        <span />
      </button>
    </div>
  );

  return (
    <div className="admin-settings-page">

      <div className="admin-settings-header">
        <div>
          <span>ADMINISTRATION / CONFIGURATION</span>
          <h1>Admin Settings</h1>
          <p>Manage campus portal configuration and administrative controls.</p>
        </div>

        <button className="admin-settings-save" onClick={saveSettings}>
          <Save size={17} /> Save Changes
        </button>
      </div>

      <div className="admin-settings-layout">

        <aside className="admin-settings-tabs">
          {tabs.map(tab => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.name}
                className={activeTab === tab.name ? "active" : ""}
                onClick={() => setActiveTab(tab.name)}
              >
                <Icon size={18} />
                {tab.name}
              </button>
            );
          })}
        </aside>

        <main className="admin-settings-content">

          {activeTab === "General" && (
            <section>
              <div className="admin-settings-section-heading">
                <Settings size={20} />
                <div>
                  <h2>General Configuration</h2>
                  <p>Manage your college portal information.</p>
                </div>
              </div>

              <label>Portal Name</label>
              <input
                value={settings.portalName}
                onChange={e => updateSetting("portalName", e.target.value)}
              />

              <label>College Name</label>
              <input
                value={settings.collegeName}
                onChange={e => updateSetting("collegeName", e.target.value)}
              />

              <label>Administrator Email</label>
              <input
                type="email"
                value={settings.adminEmail}
                onChange={e => updateSetting("adminEmail", e.target.value)}
              />

              <label>Support Email</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={e => updateSetting("supportEmail", e.target.value)}
              />
            </section>
          )}

          {activeTab === "Security" && (
            <section>
              <div className="admin-settings-section-heading">
                <Shield size={20} />
                <div>
                  <h2>Security Settings</h2>
                  <p>Manage administrative account security.</p>
                </div>
              </div>

              <Toggle
                label="Admin Approval"
                description="Require approval for new administrator accounts."
                setting="adminApproval"
              />

              <div className="admin-security-info">
                <Lock size={20} />
                <div>
                  <strong>Account Security</strong>
                  <p>Use a strong password and restrict administrator access to authorized staff.</p>
                </div>
              </div>
            </section>
          )}

          {activeTab === "Permissions" && (
            <section>
              <div className="admin-settings-section-heading">
                <Users size={20} />
                <div>
                  <h2>User Permissions</h2>
                  <p>Control student registration and portal access.</p>
                </div>
              </div>

              <Toggle
                label="Student Registration"
                description="Allow new students to create CampusFlow accounts."
                setting="studentRegistration"
              />

              <div className="admin-permission-note">
                <Shield size={18} />
                <p>Administrator roles should be assigned and verified securely by the backend.</p>
              </div>
            </section>
          )}

          {activeTab === "Notifications" && (
            <section>
              <div className="admin-settings-section-heading">
                <Bell size={20} />
                <div>
                  <h2>Notification Management</h2>
                  <p>Configure administrative alerts.</p>
                </div>
              </div>

              <Toggle
                label="Email Alerts"
                description="Receive important system notifications by email."
                setting="emailAlerts"
              />

              <Toggle
                label="Registration Alerts"
                description="Get notified when students register for events."
                setting="registrationAlerts"
              />

              <Toggle
                label="Announcement Alerts"
                description="Receive alerts when announcements are published."
                setting="announcementAlerts"
              />
            </section>
          )}

          {activeTab === "System" && (
            <section>
              <div className="admin-settings-section-heading">
                <Database size={20} />
                <div>
                  <h2>System Management</h2>
                  <p>Manage the operational state of CampusFlow.</p>
                </div>
              </div>

              <Toggle
                label="Maintenance Mode"
                description="Mark the portal as under maintenance."
                setting="maintenanceMode"
              />

              <div className="admin-system-info">
                <Wrench size={20} />
                <div>
                  <strong>CampusFlow System</strong>
                  <p>Portal version: 1.0.0</p>
                  <p>Environment: Development</p>
                </div>
              </div>
            </section>
          )}

        </main>
      </div>
    </div>
  );
}

export default AdminSettings;

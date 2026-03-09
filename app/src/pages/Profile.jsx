import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getMe } from "../services/auth.service";
import api from "../services/api";
import "./Auth.css";

export default function Profile() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Refresh profile data
    const fetchProfile = async () => {
      try {
        const data = await getMe();
        setProfile({
          name: data.name || "",
          phone: data.phone || "",
          email: data.email || "",
          address: data.address || "",
        });
      } catch {
        // handled by interceptor
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setMessage("");
    setError("");
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");
      await api.put("/api/customer/auth/me", {
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
      });
      setMessage("Profile updated successfully.");
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card profile-card">
        <h1 className="auth-card__title">My Profile</h1>

        {message && <div className="auth-card__success">{message}</div>}
        {error && <div className="auth-card__error">{error}</div>}

        <div className="profile-card__fields">
          <div className="auth-card__field">
            <label>Full Name</label>
            {editing ? (
              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            ) : (
              <p className="profile-card__value">{profile.name || "-"}</p>
            )}
          </div>

          <div className="auth-card__field">
            <label>Email</label>
            <p className="profile-card__value">{profile.email || "-"}</p>
          </div>

          <div className="auth-card__field">
            <label>Mobile Number</label>
            {editing ? (
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
            ) : (
              <p className="profile-card__value">{profile.phone || "-"}</p>
            )}
          </div>

          <div className="auth-card__field">
            <label>Address</label>
            {editing ? (
              <textarea
                value={profile.address}
                onChange={(e) => handleChange("address", e.target.value)}
                rows={3}
              />
            ) : (
              <p className="profile-card__value">{profile.address || "-"}</p>
            )}
          </div>
        </div>

        <div className="profile-card__actions">
          {editing ? (
            <>
              <button
                type="button"
                className="auth-card__submit-btn"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="auth-card__secondary-btn"
                onClick={() => setEditing(false)}
                disabled={loading}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="auth-card__submit-btn"
              onClick={() => setEditing(true)}
            >
              Edit Profile
            </button>
          )}
          <button type="button" className="auth-card__logout-btn" onClick={logout}>
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}

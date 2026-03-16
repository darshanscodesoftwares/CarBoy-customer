import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getMe } from "../services/auth.service";
import api from "../services/api";
import CancelModal from "../components/CancelModal";
import RescheduleModal from "../components/RescheduleModal";
import { FaUserCircle, FaCar, FaMapMarkerAlt, FaCalendarAlt } from "react-icons/fa";
import { FiEdit2 } from "react-icons/fi";
import "./Profile.css";

const SERVICE_LABELS = {
  PDI: "Pre-Delivery Inspection",
  UCI: "Used Car Inspection",
  VSH: "Vehicle Service History",
};

const STATUS_CONFIG = {
  FORWARDED: { badge: "Booked", badgeClass: "badge--booked" },
  RESCHEDULED: { badge: "Booked", badgeClass: "badge--booked" },
  RESCHEDULE_REQUESTED: { badge: null, message: "Reschedule in progress... We'll notify you soon." },
  CANCELLATION_REQUESTED: { badge: null, message: "Cancellation in progress... We'll notify you soon." },
  CANCELLED: { badge: "Cancelled", badgeClass: "badge--cancelled" },
  PENDING_PAYMENT: { badge: "Pending Payment", badgeClass: "badge--pending" },
  PAID: { badge: "Paid", badgeClass: "badge--paid" },
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
}

export default function Profile() {
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
  });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  useEffect(() => {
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

  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);
      const res = await api.get("/api/customer/inspection-requests");
      setBookings(res.data.data || []);
    } catch {
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleProfileChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setProfileMsg("");
    setProfileErr("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setProfileErr("");
      await api.put("/api/customer/auth/me", {
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
      });
      setProfileMsg("Profile updated successfully.");
      setEditing(false);
    } catch (err) {
      setProfileErr(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const canCancel = (status) => ["FORWARDED", "RESCHEDULED", "RESCHEDULE_REQUESTED", "PAID"].includes(status);
  const canReschedule = (status) => ["FORWARDED", "PAID"].includes(status);

  return (
    <div className="profile-page">
      {/* ===== PROFILE INFO ===== */}
      <section className="profile-section">
        <div className="profile-section__header">
          <h2 className="profile-section__title">
            <FaUserCircle className="profile-section__icon" />
            Profile Information
          </h2>
          {!editing && (
            <button className="profile-edit-btn" onClick={() => setEditing(true)}>
              <FiEdit2 size={14} /> Edit
            </button>
          )}
        </div>

        {profileMsg && <div className="profile-msg profile-msg--success">{profileMsg}</div>}
        {profileErr && <div className="profile-msg profile-msg--error">{profileErr}</div>}

        <div className="profile-info-grid">
          <div className="profile-info-item">
            <span className="profile-info-label">Full Name</span>
            {editing ? (
              <input
                className="profile-info-input"
                type="text"
                value={profile.name}
                onChange={(e) => handleProfileChange("name", e.target.value)}
              />
            ) : (
              <span className="profile-info-value">{profile.name || "-"}</span>
            )}
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Mobile Number</span>
            {editing ? (
              <input
                className="profile-info-input"
                type="tel"
                value={profile.phone}
                onChange={(e) => handleProfileChange("phone", e.target.value)}
              />
            ) : (
              <span className="profile-info-value">{profile.phone ? `+91 ${profile.phone}` : "-"}</span>
            )}
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Email ID</span>
            <span className="profile-info-value">{profile.email || "-"}</span>
          </div>
          <div className="profile-info-item">
            <span className="profile-info-label">Address</span>
            {editing ? (
              <input
                className="profile-info-input"
                type="text"
                value={profile.address}
                onChange={(e) => handleProfileChange("address", e.target.value)}
              />
            ) : (
              <span className="profile-info-value">{profile.address || "-"}</span>
            )}
          </div>
        </div>

        {editing && (
          <div className="profile-edit-actions">
            <button className="btn btn--primary" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button className="btn btn--outline" onClick={() => setEditing(false)} disabled={saving}>
              Cancel
            </button>
          </div>
        )}
      </section>

      {/* ===== MY BOOKINGS ===== */}
      <section className="profile-section">
        <h2 className="profile-section__title">
          <FaCalendarAlt className="profile-section__icon" />
          My Bookings
        </h2>

        {bookingsLoading ? (
          <div className="bookings-loading">
            <div className="auth-loading__spinner" />
          </div>
        ) : bookings.length === 0 ? (
          <p className="bookings-empty">No bookings yet.</p>
        ) : (
          <div className="bookings-list">
            {bookings.map((b) => {
              const config = STATUS_CONFIG[b.status] || {};
              return (
                <div className="booking-card" key={b.requestId || b._id}>
                  <div className="booking-card__header">
                    <h3 className="booking-card__title">
                      {SERVICE_LABELS[b.serviceType] || b.serviceType}
                    </h3>
                    {config.badge && (
                      <span className={`booking-card__badge ${config.badgeClass}`}>
                        {config.badge}
                      </span>
                    )}
                    {config.message && (
                      <span className="booking-card__status-msg">{config.message}</span>
                    )}
                  </div>

                  <div className="booking-card__details">
                    <div className="booking-card__detail">
                      <FaCar className="booking-card__detail-icon" />
                      <span>
                        {b.vehicleSnapshot?.year} {b.vehicleSnapshot?.brand} {b.vehicleSnapshot?.model}
                      </span>
                    </div>
                    <div className="booking-card__detail">
                      <FaMapMarkerAlt className="booking-card__detail-icon" />
                      <span>{b.location?.address || "-"}</span>
                    </div>
                    <div className="booking-card__detail">
                      <FaCalendarAlt className="booking-card__detail-icon" />
                      <span>
                        {formatDate(b.schedule?.date || b.scheduledDate)} at {b.schedule?.slot || "-"}
                      </span>
                    </div>
                  </div>

                  {(canCancel(b.status) || canReschedule(b.status)) && (
                    <div className="booking-card__actions">
                      {canCancel(b.status) && (
                        <button
                          className="btn btn--outline btn--sm"
                          onClick={() => setCancelTarget(b)}
                        >
                          Cancel
                        </button>
                      )}
                      {canReschedule(b.status) && (
                        <button
                          className="btn btn--outline-primary btn--sm"
                          onClick={() => setRescheduleTarget(b)}
                        >
                          Reschedule
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Logout */}
      <div className="profile-logout">
        <button className="btn btn--danger-outline" onClick={logout}>Log Out</button>
      </div>

      {/* ===== MODALS ===== */}
      {cancelTarget && (
        <CancelModal
          booking={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onSuccess={() => {
            setCancelTarget(null);
            fetchBookings();
          }}
        />
      )}

      {rescheduleTarget && (
        <RescheduleModal
          booking={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onSuccess={() => {
            setRescheduleTarget(null);
            fetchBookings();
          }}
        />
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getMe } from "../services/auth.service";
import api from "../services/api";
import { sanitizePhone, phoneError } from "../utils/phoneValidation";
import CancelModal from "../components/CancelModal";
import RescheduleModal from "../components/RescheduleModal";
import { FaUserCircle, FaCar, FaMapMarkerAlt, FaCalendarAlt } from "react-icons/fa";
import { FiEdit2 } from "react-icons/fi";
import "./Profile.css";

const SERVICE_LABELS = {
  PDI: "Pre-Delivery Inspection (PDI)",
  UCI: "Used Car Inspection (UCI)",
  VSH: "Vehicle Service History",
};

const STATUS_CONFIG = {
  FORWARDED: { badge: "Booked", badgeClass: "badge--booked" },
  RESCHEDULED: { badge: "Rescheduled", badgeClass: "badge--rescheduled" },
  RESCHEDULE_REQUESTED: { badge: null, message: "Reschedule in progress... We'll notify you soon.", messageClass: "status-msg--orange" },
  CANCELLATION_REQUESTED: { badge: null, message: "Cancellation in progress... We'll notify you soon.", messageClass: "status-msg--orange" },
  CANCELLED: { badge: "Cancelled", badgeClass: "badge--cancelled" },
  ASSIGNMENT_FAILED: { badge: "Assignment Failed", badgeClass: "badge--failed" },
  PENDING_PAYMENT: { badge: "Pending Payment", badgeClass: "badge--pending" },
  PAID: { badge: "Paid", badgeClass: "badge--paid" },
  PARTIALLY_PAID: { badge: "Partial Payment", badgeClass: "badge--partial" },
  EXPERT_ASSIGNED: { badge: "Expert Assigned", badgeClass: "badge--expert-assigned" },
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
    setProfile((prev) => ({ ...prev, [field]: field === "phone" ? sanitizePhone(value) : value }));
    setProfileMsg("");
    setProfileErr("");
  };

  const handleSave = async () => {
    if (profile.phone) {
      const pErr = phoneError(profile.phone);
      if (pErr) { setProfileErr(pErr); return; }
    }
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

  const CANCELLED_STATUSES = ["CANCELLED", "REFUNDED", "CANCELLATION_REQUESTED"];
  const canCancel = (status, serviceType) =>
    !CANCELLED_STATUSES.includes(status) &&
    (serviceType === "VSH" ? status === "PAID" : true);
  const RESCHEDULE_LOCKED_JOB_STATUSES = ["reached", "in_inspection", "inspection_completed", "completed", "report_sent"];
  const canReschedule = (status, serviceType) =>
    serviceType !== "VSH" && ["FORWARDED", "PAID", "PARTIALLY_PAID", "EXPERT_ASSIGNED", "RESCHEDULED", "RESCHEDULE_REQUESTED"].includes(status);
  const isRescheduleLocked = (jobStatus) =>
    !!jobStatus && RESCHEDULE_LOCKED_JOB_STATUSES.includes(jobStatus);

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
                maxLength={10}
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
              const hasRefund = b.refund?.processedAt;
              const effectiveStatus = hasRefund ? "REFUNDED" : b.status;

              let badge = null;
              let badgeClass = "";
              let statusMsg = null;
              let statusMsgClass = "";

              if (hasRefund) {
                badge = "Refunded";
                badgeClass = "badge--refunded";
              } else {
                const config = STATUS_CONFIG[b.status] || {};
                badge = config.badge;
                badgeClass = config.badgeClass || "";
                statusMsg = config.message;
                statusMsgClass = config.messageClass || "";

                // VSH-specific badge overrides
                if (b.serviceType === "VSH") {
                  if (b.status === "PAID") {
                    badge = "Pending — Report Being Prepared";
                    badgeClass = "badge--pending-report";
                    statusMsg = null;
                  } else if (b.status === "EXPERT_ASSIGNED") {
                    badge = "Report Ready";
                    badgeClass = "badge--report-ready";
                    statusMsg = null;
                  }
                }

                // Live job status overrides — show real-time IE progress
                const JOB_STATUS_BADGE = {
                  traveling:            { badge: "Expert On The Way",   badgeClass: "badge--traveling" },
                  reached:              { badge: "Expert Arrived",       badgeClass: "badge--reached" },
                  in_inspection:        { badge: "Inspection In Progress", badgeClass: "badge--in-inspection" },
                  inspection_completed: { badge: "Inspection Completed", badgeClass: "badge--completed" },
                  completed:            { badge: "Inspection Completed", badgeClass: "badge--completed" },
                  report_sent:          { badge: "Report Ready",         badgeClass: "badge--report-ready" },
                };
                if (b.jobStatus && JOB_STATUS_BADGE[b.jobStatus]) {
                  badge = JOB_STATUS_BADGE[b.jobStatus].badge;
                  badgeClass = JOB_STATUS_BADGE[b.jobStatus].badgeClass;
                  statusMsg = null;
                }
              }

              return (
                <div className={`booking-card ${hasRefund || b.status === "CANCELLED" ? "booking-card--settled" : ""}`} key={b.requestId || b._id}>
                  <div className="booking-card__header">
                    <h3 className="booking-card__title">
                      {SERVICE_LABELS[b.serviceType] || b.serviceType}
                    </h3>
                    {badge && (
                      <span className={`booking-card__badge ${badgeClass}`}>
                        {badge}
                      </span>
                    )}
                    {statusMsg && (
                      <span className={`booking-card__status-msg ${statusMsgClass}`}>{statusMsg}</span>
                    )}
                  </div>

                  <div className="booking-card__details">
                    <div className="booking-card__detail">
                      <FaCar className="booking-card__detail-icon" />
                      {b.serviceType === "VSH" ? (
                        <span>
                          {[b.vehicleSnapshot?.registrationNumber, b.vehicleSnapshot?.model].filter(Boolean).join(" — ") || "-"}
                        </span>
                      ) : (
                        <span>
                          {[b.vehicleSnapshot?.year, b.vehicleSnapshot?.brand, b.vehicleSnapshot?.model].filter(Boolean).join(" ") || "-"}
                        </span>
                      )}
                    </div>
                    {b.serviceType !== "VSH" && (
                      <div className="booking-card__detail">
                        <FaMapMarkerAlt className="booking-card__detail-icon" />
                        <span>{b.location?.address || "-"}</span>
                      </div>
                    )}
                    {b.serviceType !== "VSH" && (
                      <div className="booking-card__detail">
                        <FaCalendarAlt className="booking-card__detail-icon" />
                        <span>
                          {formatDate(b.schedule?.date || b.scheduledDate)} at {b.schedule?.slot || "-"}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Payment info */}
                  {b.status === "PARTIALLY_PAID" && b.payment && (
                    <div className="booking-card__payment-info">
                      <span className="booking-card__payment-paid">₹{b.payment.paidAmount?.toLocaleString("en-IN")} paid</span>
                      <span className="booking-card__payment-dot">·</span>
                      <span className="booking-card__payment-remaining">₹{b.payment.remainingAmount?.toLocaleString("en-IN")} remaining</span>
                      {b.payment.razorpayPaymentLinkUrl && (
                        <a
                          className="btn btn--outline-primary btn--sm booking-card__pay-remaining"
                          href={b.payment.razorpayPaymentLinkUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Pay Remaining
                        </a>
                      )}
                    </div>
                  )}

                  {b.status === "PAID" && b.payment?.type === "FULL" && b.payment?.amount && (
                    <div className="booking-card__payment-info">
                      <span className="booking-card__payment-paid">Full payment of ₹{b.payment.amount?.toLocaleString("en-IN")} paid</span>
                    </div>
                  )}

                  {b.appliedCoupon?.code && (
                    <div className="booking-card__coupon-info">
                      🏷️ Coupon <strong>{b.appliedCoupon.code}</strong> applied — ₹{b.appliedCoupon.discount?.toLocaleString("en-IN")} off
                    </div>
                  )}

                  {b.serviceType === "VSH" && b.status === "EXPERT_ASSIGNED" && b.vshFile?.url && (
                    <div className="booking-card__report">
                      <a
                        href={b.vshFile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--outline-primary btn--sm booking-card__report-btn"
                      >
                        ↓ Download Report
                      </a>
                    </div>
                  )}

                  {/* Extra info based on status */}
                  {b.status === "RESCHEDULED" && b.reschedule?.originalSchedule?.date && (
                    <div className="booking-card__info booking-card__info--green">
                      Rescheduled from {formatDate(b.reschedule.originalSchedule.date)} {b.reschedule.originalSchedule.slot}
                    </div>
                  )}

                  {b.status === "CANCELLED" && b.cancellation?.reason && (
                    <div className="booking-card__info booking-card__info--red">
                      Reason: {b.cancellation.reason}
                    </div>
                  )}

                  {b.status === "ASSIGNMENT_FAILED" && (
                    <div className="booking-card__info booking-card__info--red">
                      {b.assignmentFailure?.reason || "No expert was assigned within the required time."}
                    </div>
                  )}

                  {hasRefund && (
                    <div className="booking-card__refund-block">
                      <p className="booking-card__refund-amount">
                        ₹{b.refund.amount} refunded to your account
                      </p>
                      {b.refund.cancellationFee > 0 && (
                        <p className="booking-card__refund-fee">
                          A cancellation fee of ₹{b.refund.cancellationFee} ({b.refund.cancellationFeePercent}%) was deducted — late cancellation (within 1 hour of inspection)
                        </p>
                      )}
                      <p className="booking-card__refund-note">
                        Refund typically takes 5–7 business days to reflect
                      </p>
                    </div>
                  )}

                  {(canCancel(effectiveStatus, b.serviceType) || canReschedule(effectiveStatus, b.serviceType)) && (
                    <div className="booking-card__actions">
                      {canCancel(effectiveStatus, b.serviceType) && (
                        <button
                          className="btn btn--outline btn--sm"
                          onClick={() => setCancelTarget(b)}
                        >
                          Cancel
                        </button>
                      )}
                      {canReschedule(effectiveStatus, b.serviceType) && (
                        <button
                          className="btn btn--outline-primary btn--sm"
                          disabled={isRescheduleLocked(b.jobStatus)}
                          title={isRescheduleLocked(b.jobStatus) ? "Reschedule is not available after the inspection expert has arrived" : undefined}
                          onClick={() => !isRescheduleLocked(b.jobStatus) && setRescheduleTarget(b)}
                          style={isRescheduleLocked(b.jobStatus) ? { opacity: 0.45, cursor: "not-allowed" } : undefined}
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

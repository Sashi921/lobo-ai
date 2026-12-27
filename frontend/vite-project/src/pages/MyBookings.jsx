import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";
import { cancelBooking, getMyBookings, rescheduleBooking } from "../service/bookingService.js";
import { getSessionUser, isAuthenticated } from "../service/session.js";

const statusFilters = ["all", "confirmed", "pending", "completed", "cancelled"];

const readSavedCount = (userId) => {
  try {
    const raw = localStorage.getItem(`mediflow_favorites_${userId || "guest"}`);
    if (!raw) return 6;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
};

const formatDate = (value) => (value ? String(value).slice(0, 10) : "Date TBD");
const formatPayment = (mode) => (mode === "instant_upi" ? "Online Instant" : "Pay at Venue");

function MyBookings() {
  const navigate = useNavigate();
  const user = getSessionUser();
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("soonest");

  // Interactive modals & actions
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ appointmentDate: "", appointmentTime: "" });
  const [actionBusy, setActionBusy] = useState(false);
  const [copiedId, setCopiedId] = useState("");

  const savedPlacesCount = readSavedCount(user?._id);

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    setStatus("Loading orders...");

    try {
      const data = await getMyBookings();
      setBookings(data.bookings || []);
      setStatus(`Synced ${data.total ?? (data.bookings || []).length} order(s)`);
    } catch (err) {
      setBookings([]);
      setError(err.message || "Unable to load orders");
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated()) {
      Promise.resolve().then(() => void loadBookings());
    }
  }, []);

  // Stats
  const activeBookings = bookings.filter((item) => {
    const s = String(item.status || "pending").toLowerCase();
    return s === "confirmed" || s === "pending";
  });
  const completedBookings = bookings.filter((item) => String(item.status || "").toLowerCase() === "completed");
  const cancelledBookings = bookings.filter((item) => String(item.status || "").toLowerCase() === "cancelled");
  const totalSpent = [...activeBookings, ...completedBookings].reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0
  );

  // Filtered & sorted list
  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = bookings.filter((item) => {
      const itemStatus = String(item.status || "pending").toLowerCase();
      const matchesStatus = activeFilter === "all" || itemStatus === activeFilter;

      const title = (item.doctorId?.name || item.serviceName || "").toLowerCase();
      const category = (item.doctorId?.specialization || item.service || "").toLowerCase();
      const ref = (item.confirmationId || "").toLowerCase();
      const loc = (item.location || "").toLowerCase();
      const customer = (item.customerName || "").toLowerCase();

      const matchesSearch =
        !q || ref.includes(q) || title.includes(q) || category.includes(q) || loc.includes(q) || customer.includes(q);

      return matchesStatus && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "latest") {
        return new Date(b.appointmentDate || 0) - new Date(a.appointmentDate || 0);
      }
      if (sortBy === "price") {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      }
      return new Date(a.appointmentDate || 0) - new Date(b.appointmentDate || 0);
    });
  }, [bookings, searchQuery, activeFilter, sortBy]);

  const upcomingList = filteredBookings.filter((item) => {
    const s = String(item.status || "pending").toLowerCase();
    return s === "confirmed" || s === "pending";
  });
  const historyList = filteredBookings.filter((item) => {
    const s = String(item.status || "pending").toLowerCase();
    return s === "completed" || s === "cancelled";
  });

  const handleCancel = async (item) => {
    const ok = window.confirm(`Cancel booking ${item.confirmationId} (${item.doctorId?.name || item.serviceName || "Local Venue"})?`);
    if (!ok) return;

    setActionBusy(true);
    setError("");
    try {
      await cancelBooking(item.confirmationId);
      setStatus(`Booking ${item.confirmationId} cancelled`);
      if (selectedBooking?.confirmationId === item.confirmationId) {
        setSelectedBooking(null);
      }
      await loadBookings();
    } catch (err) {
      setError(err.message || "Unable to cancel booking");
    } finally {
      setActionBusy(false);
    }
  };

  const openReschedule = (item) => {
    setError("");
    setRescheduleTarget(item);
    setRescheduleForm({
      appointmentDate: formatDate(item.appointmentDate) === "Date TBD" ? "" : formatDate(item.appointmentDate),
      appointmentTime: item.appointmentTime || ""
    });
  };

  const handleRescheduleSubmit = async (event) => {
    event.preventDefault();
    if (!rescheduleTarget) return;

    if (!rescheduleForm.appointmentDate || !rescheduleForm.appointmentTime) {
      setError("Please select both a new date and time.");
      return;
    }

    setActionBusy(true);
    setError("");
    try {
      await rescheduleBooking(rescheduleTarget.confirmationId, rescheduleForm);
      setStatus(`Booking ${rescheduleTarget.confirmationId} rescheduled`);
      setRescheduleTarget(null);
      await loadBookings();
    } catch (err) {
      setError(err.message || "Unable to reschedule booking");
    } finally {
      setActionBusy(false);
    }
  };

  const handleBookAgain = (item) => {
    navigate("/book", {
      state: {
        doctorId: item.doctorId?._id || "",
        doctorName: item.doctorId?.name || "",
        serviceName: item.serviceName || item.doctorId?.name || "",
        service: item.service || "Service booking",
        location: item.location || "",
        price: Number(item.price) || 0,
        specialization: item.doctorId?.specialization || ""
      }
    });
  };

  const handleCopyRef = async (refId) => {
    try {
      await navigator.clipboard.writeText(refId);
      setCopiedId(refId);
      setTimeout(() => setCopiedId(""), 1600);
    } catch {
      // Clipboard blocked in some contexts
    }
  };

  const renderCard = (item) => {
    const itemStatus = String(item.status || "pending").toLowerCase();
    const isActive = itemStatus === "confirmed" || itemStatus === "pending";
    const title = item.doctorId?.name || item.serviceName || "Local Venue";
    const subtitle = item.doctorId?.specialization || item.service || "Reserved Slot";

    return (
      <article key={item._id || item.confirmationId} className="booking-card">
        <div>
          <p className="muted">Ref ID</p>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h3 style={{ margin: 0 }}>{item.confirmationId}</h3>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: "2px 8px", fontSize: "0.7rem" }}
              onClick={() => void handleCopyRef(item.confirmationId)}
            >
              {copiedId === item.confirmationId ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        <div>
          <p style={{ fontWeight: 700 }}>{title}</p>
          <p className="muted">{subtitle}{item.location ? ` • ${item.location}` : ""}</p>
          {Number(item.price) > 0 ? (
            <p className="muted" style={{ fontSize: "0.8rem", fontWeight: 600 }}>
              INR {item.price} • {formatPayment(item.paymentMethod)}
            </p>
          ) : null}
        </div>

        <div>
          <p style={{ fontWeight: 600 }}>{formatDate(item.appointmentDate)}</p>
          <p className="muted">🕒 {item.appointmentTime || "Time TBD"}</p>
        </div>

        <div className="status-wrap">
          <span className={`status-badge status-${itemStatus}`}>
            {itemStatus === "completed" ? "✓" : "●"} {itemStatus}
          </span>
        </div>

        <div className="booking-actions" style={{ flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setSelectedBooking(item)}
          >
            Details
          </button>
          {isActive ? (
            <>
              <button
                type="button"
                className="btn-dark"
                disabled={actionBusy}
                onClick={() => openReschedule(item)}
              >
                Reschedule
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={actionBusy}
                onClick={() => void handleCancel(item)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-dark"
              onClick={() => handleBookAgain(item)}
            >
              Book Again
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <AppShell
      title="Order History & Dashboard"
      subtitle="Track upcoming reservations, manage active slots, and revisit past favorites."
      actionLabel="Explore New Venues"
      actionTo="/doctors"
    >
      {!isAuthenticated() ? (
        <section className="shell-panel">
          <p className="muted">Please sign in to view your orders and active bookings.</p>
          <Link className="btn-primary" to="/login" style={{ marginTop: 12 }}>
            Sign In Now
          </Link>
        </section>
      ) : null}

      {isAuthenticated() ? (
        <>
          {/* Summary Stats */}
          <section className="shell-panel dashboard-summary">
            <div className="dashboard-card">
              <p className="eyebrow">🔥 Active Slots</p>
              <h2>{activeBookings.length}</h2>
              <p className="muted">Upcoming reservations</p>
            </div>
            <div className="dashboard-card">
              <p className="eyebrow">✓ Completed</p>
              <h2>{completedBookings.length}</h2>
              <p className="muted">{cancelledBookings.length} cancelled</p>
            </div>
            <Link to="/profile" className="dashboard-card" style={{ textDecoration: "none", color: "inherit" }}>
              <p className="eyebrow">⭐ Saved Places</p>
              <h2>{savedPlacesCount}</h2>
              <p className="muted">View in profile →</p>
            </Link>
            <div className="dashboard-card">
              <p className="eyebrow">💰 Total Value</p>
              <h2>INR {totalSpent}</h2>
              <p className="muted">Active &amp; completed</p>
            </div>
          </section>

          {/* Search, Filter Tabs & Sort Toolbar */}
          <section
            className="shell-panel"
            style={{ marginBottom: 20, display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between" }}>
              <input
                type="text"
                placeholder="Search by Ref ID, venue, category, location..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                style={{
                  flex: "1 1 260px",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: "var(--surface)",
                  color: "var(--text-primary)",
                  outline: "none"
                }}
              />

              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "var(--surface)",
                    color: "var(--text-primary)"
                  }}
                >
                  <option value="soonest">Sort: Soonest first</option>
                  <option value="latest">Sort: Latest first</option>
                  <option value="price">Sort: Highest price</option>
                </select>

                <button
                  type="button"
                  className="btn-dark"
                  disabled={loading}
                  onClick={() => void loadBookings()}
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {statusFilters.map((filterKey) => {
                const count =
                  filterKey === "all"
                    ? bookings.length
                    : bookings.filter((b) => String(b.status || "pending").toLowerCase() === filterKey).length;
                const isSelected = activeFilter === filterKey;

                return (
                  <button
                    key={filterKey}
                    type="button"
                    className={isSelected ? "btn-primary" : "btn-ghost"}
                    style={{ textTransform: "capitalize", padding: "6px 14px", fontSize: "0.82rem" }}
                    onClick={() => setActiveFilter(filterKey)}
                  >
                    {filterKey} ({count})
                  </button>
                );
              })}
            </div>
          </section>
        </>
      ) : null}

      {status ? <p className="muted" style={{ marginBottom: 16, fontSize: "0.84rem" }}>{status}</p> : null}
      {error ? <p className="muted" style={{ color: "var(--deep-red)", marginBottom: 16 }}>⚠️ {error}</p> : null}

      {isAuthenticated() && bookings.length === 0 && !loading ? (
        <section className="empty-state shell-panel">
          <h3>No active orders yet</h3>
          <p className="muted">When you reserve a venue or spot, it will appear here with live tracking.</p>
          <Link className="btn-primary" to="/doctors">
            Discover Venues &amp; Book ✦
          </Link>
        </section>
      ) : null}

      {isAuthenticated() && bookings.length > 0 && filteredBookings.length === 0 ? (
        <section className="empty-state shell-panel">
          <h3>No bookings match your filters</h3>
          <p className="muted">Try clearing your search or switching status filter to All.</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("all");
            }}
          >
            Clear Filters
          </button>
        </section>
      ) : null}

      {isAuthenticated() && filteredBookings.length > 0 ? (
        <section className="booking-stack">
          <div className="section-head">
            <div>
              <p className="eyebrow">Active Reservations</p>
              <h2>Upcoming Bookings ({upcomingList.length})</h2>
            </div>
            <Link to="/doctors#assistant" className="btn-ghost">
              Ask LOBO AI
            </Link>
          </div>

          <div className="booking-list">
            {upcomingList.length === 0 ? (
              <p className="muted">No upcoming bookings match the current filter.</p>
            ) : (
              upcomingList.map(renderCard)
            )}
          </div>

          <div className="section-head" style={{ marginTop: 24 }}>
            <div>
              <p className="eyebrow">Visit History</p>
              <h2>Completed &amp; Cancelled ({historyList.length})</h2>
            </div>
          </div>

          <div className="booking-list">
            {historyList.length === 0 ? (
              <p className="muted">No completed or cancelled orders yet.</p>
            ) : (
              historyList.map(renderCard)
            )}
          </div>
        </section>
      ) : null}

      {/* Booking Details / Receipt Modal */}
      {selectedBooking ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 10000
          }}
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="shell-panel"
            style={{ width: "100%", maxWidth: 500, background: "var(--surface)" }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <p className="eyebrow">Booking Receipt</p>
                <h3 style={{ margin: 0 }}>{selectedBooking.confirmationId}</h3>
              </div>
              <button type="button" className="btn-ghost" onClick={() => setSelectedBooking(null)}>
                Close
              </button>
            </div>

            <div className="summary-list">
              <div>
                <span className="muted">Venue / Service</span>
                <strong>{selectedBooking.doctorId?.name || selectedBooking.serviceName || "Local Venue"}</strong>
              </div>
              <div>
                <span className="muted">Category</span>
                <strong>{selectedBooking.doctorId?.specialization || selectedBooking.service}</strong>
              </div>
              {selectedBooking.location ? (
                <div>
                  <span className="muted">Location</span>
                  <strong>{selectedBooking.location}</strong>
                </div>
              ) : null}
              <div>
                <span className="muted">Date &amp; Time</span>
                <strong>{formatDate(selectedBooking.appointmentDate)} • {selectedBooking.appointmentTime}</strong>
              </div>
              <div>
                <span className="muted">Status</span>
                <strong style={{ textTransform: "capitalize" }}>{selectedBooking.status || "pending"}</strong>
              </div>
              <div>
                <span className="muted">Guest Name</span>
                <strong>{selectedBooking.customerName}</strong>
              </div>
              <div>
                <span className="muted">Email</span>
                <strong>{selectedBooking.customerEmail}</strong>
              </div>
              <div>
                <span className="muted">Phone</span>
                <strong>{selectedBooking.customerPhone}</strong>
              </div>
              <div>
                <span className="muted">Payment Mode</span>
                <strong>{formatPayment(selectedBooking.paymentMethod)}</strong>
              </div>
              <div>
                <span className="muted">Amount</span>
                <strong>{Number(selectedBooking.price) > 0 ? `INR ${selectedBooking.price}` : "N/A"}</strong>
              </div>
              {selectedBooking.disease ? (
                <div>
                  <span className="muted">Notes</span>
                  <strong>{selectedBooking.disease}</strong>
                </div>
              ) : null}
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 16, flexWrap: "wrap" }}>
              <button type="button" className="btn-ghost" onClick={() => void handleCopyRef(selectedBooking.confirmationId)}>
                {copiedId === selectedBooking.confirmationId ? "Copied Ref ID!" : "Copy Ref ID"}
              </button>
              <button type="button" className="btn-dark" onClick={() => window.print()}>
                Print Receipt
              </button>
              <button type="button" className="btn-primary" onClick={() => setSelectedBooking(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Reschedule Modal */}
      {rescheduleTarget ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 10000
          }}
          onClick={() => setRescheduleTarget(null)}
        >
          <form
            className="shell-panel"
            style={{ width: "100%", maxWidth: 420, background: "var(--surface)" }}
            onSubmit={handleRescheduleSubmit}
            onClick={(event) => event.stopPropagation()}
          >
            <p className="eyebrow">Reschedule Booking</p>
            <h3 style={{ marginBottom: 4 }}>{rescheduleTarget.confirmationId}</h3>
            <p className="muted" style={{ marginBottom: 16 }}>
              {rescheduleTarget.doctorId?.name || rescheduleTarget.serviceName || "Local Venue"}
            </p>

            <div className="booking-grid">
              <div className="fake-field">
                <label>New Date</label>
                <input
                  type="date"
                  required
                  value={rescheduleForm.appointmentDate}
                  onChange={(event) =>
                    setRescheduleForm((current) => ({ ...current, appointmentDate: event.target.value }))
                  }
                />
              </div>
              <div className="fake-field">
                <label>New Time</label>
                <input
                  type="time"
                  required
                  value={rescheduleForm.appointmentTime}
                  onChange={(event) =>
                    setRescheduleForm((current) => ({ ...current, appointmentTime: event.target.value }))
                  }
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setRescheduleTarget(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={actionBusy}>
                {actionBusy ? "Saving..." : "Save New Slot"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </AppShell>
  );
}

export default MyBookings;

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";
import { createBooking } from "../service/bookingService.js";

function BookAppointment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("pay_at_venue");
  const [form, setForm] = useState({
    doctorId: "",
    shopId: "",
    doctorName: "",
    serviceName: "",
    location: "",
    price: 0,
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    appointmentDate: "",
    appointmentTime: "",
    service: "Service booking",
    disease: ""
  });

  useEffect(() => {
    if (!location.state) return;

    setForm((current) => ({
      ...current,
      doctorId: location.state.doctorId || current.doctorId,
      shopId: location.state.shopId || current.shopId,
      doctorName: location.state.doctorName || current.doctorName,
      appointmentDate: location.state.appointmentDate || current.appointmentDate,
      appointmentTime: location.state.appointmentTime || current.appointmentTime,
      disease: location.state.specialization || current.disease,
      serviceName: location.state.serviceName || current.serviceName,
      location: location.state.location || current.location,
      price: location.state.price || current.price,
      service: location.state.service || current.service
    }));
  }, [location.state]);

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("Processing reservation...");

    try {
      const payload = {
        ...(form.doctorId ? { doctorId: form.doctorId } : {}),
        ...(form.shopId ? { shopId: form.shopId } : {}),
        doctorName: form.doctorName,
        serviceName: form.serviceName || form.doctorName,
        location: form.location,
        price: form.price,
        paymentMethod,
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        service: form.service,
        disease: form.disease || "General booking"
      };
      const data = await createBooking(payload);
      setStatus(`Order Confirmed! Ref ID: ${data.confirmationId}`);
      setTimeout(() => navigate("/bookings"), 800);
    } catch (err) {
      setError(err.message || "Unable to process booking");
      setStatus("");
    }
  };

  const activeStep = status.startsWith("Order Confirmed")
    ? 4
    : form.customerName && form.customerEmail && form.customerPhone
      ? 3
      : form.appointmentDate && form.appointmentTime
        ? 2
        : 1;

  const basePrice = form.price || 0;
  const platformFee = basePrice > 0 ? 0 : 0;
  const grandTotal = basePrice + platformFee;

  return (
    <AppShell
      title="Complete Your Order"
      subtitle="Verify schedule, enter customer info, and lock in your priority slot."
      actionLabel="View All Orders"
      actionTo="/bookings"
    >
      <div className="booking-flow-layout">
        <form className="shell-panel booking-flow" onSubmit={handleSubmit}>
          {/* Step Progress Tracker */}
          <div className="booking-steps">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className={`booking-step ${activeStep >= step ? "booking-step-active" : ""}`}>
                <span>{step}</span>
                <p>{step === 1 ? "Schedule" : step === 2 ? "Customer Info" : step === 3 ? "Payment" : "Confirmed"}</p>
              </div>
            ))}
          </div>

          {/* Step 1: Schedule Selection */}
          <section className="booking-section">
            <div className="section-head">
              <div>
                <p className="eyebrow">Step 01</p>
                <h3>Select Date & Slot</h3>
              </div>
            </div>
            <div className="booking-grid">
              <div className="fake-field">
                <label>Date</label>
                <input
                  type="date"
                  value={form.appointmentDate}
                  onChange={(event) => handleChange("appointmentDate", event.target.value)}
                  required
                />
              </div>
              <div className="fake-field">
                <label>Time Slot</label>
                <input
                  type="time"
                  value={form.appointmentTime}
                  onChange={(event) => handleChange("appointmentTime", event.target.value)}
                  required
                />
              </div>
            </div>
          </section>

          {/* Step 2: Customer Details */}
          <section className="booking-section">
            <div className="section-head">
              <div>
                <p className="eyebrow">Step 02</p>
                <h3>Guest Information</h3>
              </div>
            </div>
            <div className="booking-grid">
              <div className="fake-field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={form.customerName}
                  onChange={(event) => handleChange("customerName", event.target.value)}
                  required
                />
              </div>
              <div className="fake-field">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={form.customerEmail}
                  onChange={(event) => handleChange("customerEmail", event.target.value)}
                  required
                />
              </div>
              <div className="fake-field">
                <label>Phone Number</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  value={form.customerPhone}
                  onChange={(event) => handleChange("customerPhone", event.target.value)}
                  required
                />
              </div>
            </div>
          </section>

          {/* Step 3: Venue & Payment Method */}
          <section className="booking-section">
            <div className="section-head">
              <div>
                <p className="eyebrow">Step 03</p>
                <h3>Venue & Payment Option</h3>
              </div>
            </div>
            <div className="booking-grid">
              <div className="fake-field">
                <label>Venue Name</label>
                <input
                  placeholder="Venue or service name"
                  value={form.serviceName || form.doctorName}
                  onChange={(event) => handleChange("serviceName", event.target.value)}
                />
              </div>
              <div className="fake-field">
                <label>Category</label>
                <input
                  value={form.service}
                  onChange={(event) => handleChange("service", event.target.value)}
                />
              </div>
              <div className="fake-field">
                <label>Base Price (INR)</label>
                <input
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(event) => handleChange("price", Number(event.target.value))}
                />
              </div>
              <div className="fake-field">
                <label>Location / Area</label>
                <input
                  placeholder="Neighborhood or address"
                  value={form.location}
                  onChange={(event) => handleChange("location", event.target.value)}
                />
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="payment-method-selector" style={{ marginTop: 16 }}>
              <label className="fake-field-label">Payment Method</label>
              <div className="payment-options">
                <button
                  type="button"
                  className={`payment-option-card ${paymentMethod === "pay_at_venue" ? "is-selected" : ""}`}
                  onClick={() => setPaymentMethod("pay_at_venue")}
                >
                  <span className="pay-icon">🏬</span>
                  <div className="pay-text">
                    <strong>Pay at Venue</strong>
                    <span className="muted">Card, Cash, or UPI on arrival</span>
                  </div>
                </button>
                <button
                  type="button"
                  className={`payment-option-card ${paymentMethod === "instant_upi" ? "is-selected" : ""}`}
                  onClick={() => setPaymentMethod("instant_upi")}
                >
                  <span className="pay-icon">⚡</span>
                  <div className="pay-text">
                    <strong>Instant Online Reserve</strong>
                    <span className="muted">Priority confirmation</span>
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* Notes */}
          <div className="fake-field">
            <label>Special Instructions / Notes</label>
            <textarea
              rows={3}
              placeholder="Allergies, table preferences, or special requests..."
              value={form.disease}
              onChange={(event) => handleChange("disease", event.target.value)}
            />
          </div>

          <div className="panel-actions">
            <Link to="/doctors" className="btn-dark">
              ← Back to Explore
            </Link>
            <button type="submit" className="btn-primary">
              Confirm & Lock Order ✦
            </button>
          </div>

          {error ? <p className="muted" style={{ color: "var(--deep-red)", marginTop: 16 }}>⚠️ {error}</p> : null}
          {status ? <p className="muted" style={{ marginTop: 16, fontWeight: 700 }}>⏳ {status}</p> : null}
        </form>

        {/* Order Summary Sidebar */}
        <aside className="shell-panel booking-summary">
          <div className="order-summary-badge">
            <span>🔥 Trending Guarantee</span>
          </div>
          <p className="eyebrow">Order Breakdown</p>
          <h3 style={{ marginTop: 4 }}>{form.serviceName || form.doctorName || "Selected Venue"}</h3>
          <p className="muted">{form.location || "Location pending"}</p>

          <div className="summary-list">
            <div>
              <span className="muted">Date</span>
              <strong>{form.appointmentDate || "Not selected"}</strong>
            </div>
            <div>
              <span className="muted">Time Slot</span>
              <strong>{form.appointmentTime || "Not selected"}</strong>
            </div>
            <div>
              <span className="muted">Service Type</span>
              <strong>{form.service}</strong>
            </div>
            <div>
              <span className="muted">Payment Mode</span>
              <strong style={{ textTransform: "capitalize" }}>
                {paymentMethod === "pay_at_venue" ? "Pay at Venue" : "Online Instant"}
              </strong>
            </div>
            <hr style={{ borderColor: "var(--border)", margin: "8px 0" }} />
            <div>
              <span className="muted">Base Venue Rate</span>
              <span>INR {basePrice}</span>
            </div>
            <div>
              <span className="muted">Booking Fee</span>
              <span style={{ color: "var(--success)" }}>FREE</span>
            </div>
            <div>
              <span className="muted" style={{ fontWeight: 700, color: "var(--charcoal)" }}>Total Payable</span>
              <strong style={{ fontSize: "1.2rem", color: "var(--primary)" }}>INR {grandTotal}</strong>
            </div>
          </div>

          <div className="booking-note">
            <p>✓ Instant Confirmation • Free Cancellation within 24 hours • 100% Verified Spot.</p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

export default BookAppointment;

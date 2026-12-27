import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";
import { createDoctorProfile } from "../service/doctorService.js";

const initialForm = {
  name: "",
  specialization: "Cardiology",
  email: "",
  phone: "",
  start: "09:00",
  end: "17:00",
  slotDuration: "30",
  daysAvailable: ["MON", "TUE", "WED", "THU", "FRI"],
  timezone: "Asia/Kolkata"
};

const dayOptions = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function DoctorRegister() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleDayToggle = (day) => {
    setForm((current) => ({
      ...current,
      daysAvailable: current.daysAvailable.includes(day)
        ? current.daysAvailable.filter((item) => item !== day)
        : [...current.daysAvailable, day]
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("Creating doctor profile...");

    try {
      const payload = {
        name: form.name,
        specialization: form.specialization,
        email: form.email,
        phone: form.phone,
        workingHours: { start: form.start, end: form.end },
        slotDuration: Number(form.slotDuration),
        daysAvailable: form.daysAvailable,
        timezone: form.timezone
      };

      await createDoctorProfile(payload);
      setStatus("Doctor profile created successfully");
      navigate("/profile");
    } catch (err) {
      setError(err.message || "Unable to create doctor profile");
      setStatus("");
    }
  };

  return (
    <AppShell
      title="Provider onboarding"
      subtitle="Create your provider profile, set working hours, and publish availability for customers."
      actionLabel="Go to profile"
      actionTo="/profile"
    >
      <form className="shell-panel auth-panel" onSubmit={handleSubmit}>
        <div className="booking-grid">
          <div className="fake-field">
            <label>Name</label>
            <input value={form.name} onChange={(event) => handleChange("name", event.target.value)} placeholder="Doctor name" />
          </div>
          <div className="fake-field">
            <label>Specialization</label>
            <select value={form.specialization} onChange={(event) => handleChange("specialization", event.target.value)}>
              <option>Cardiology</option>
              <option>Dermatology</option>
              <option>Neurology</option>
              <option>Orthopedics</option>
              <option>Pediatrics</option>
              <option>Rheumatology</option>
            </select>
          </div>
          <div className="fake-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(event) => handleChange("email", event.target.value)} placeholder="doctor@example.com" />
          </div>
          <div className="fake-field">
            <label>Phone</label>
            <input value={form.phone} onChange={(event) => handleChange("phone", event.target.value)} placeholder="+91..." />
          </div>
          <div className="fake-field">
            <label>Start time</label>
            <input type="time" value={form.start} onChange={(event) => handleChange("start", event.target.value)} />
          </div>
          <div className="fake-field">
            <label>End time</label>
            <input type="time" value={form.end} onChange={(event) => handleChange("end", event.target.value)} />
          </div>
          <div className="fake-field">
            <label>Slot duration (min)</label>
            <input type="number" min="10" step="5" value={form.slotDuration} onChange={(event) => handleChange("slotDuration", event.target.value)} />
          </div>
          <div className="fake-field">
            <label>Timezone</label>
            <input value={form.timezone} onChange={(event) => handleChange("timezone", event.target.value)} />
          </div>
        </div>

        <div className="shell-panel" style={{ marginTop: 20 }}>
          <p className="eyebrow">Days available</p>
          <div className="chip-list" style={{ marginTop: 12 }}>
            {dayOptions.map((day) => (
              <button
                key={day}
                type="button"
                className={`chip ${form.daysAvailable.includes(day) ? "chip-active" : ""}`}
                onClick={() => handleDayToggle(day)}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        {error ? <p className="muted" style={{ color: "var(--deep-red)", marginTop: 16 }}>{error}</p> : null}
        {status ? <p className="muted" style={{ marginTop: 16 }}>{status}</p> : null}

        <div className="panel-actions" style={{ marginTop: 20 }}>
          <Link className="btn-dark" to="/login">Need login?</Link>
          <button type="submit" className="btn-primary">
            Publish profile
          </button>
        </div>
      </form>
    </AppShell>
  );
}

export default DoctorRegister;

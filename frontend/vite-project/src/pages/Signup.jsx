import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";
import { registerUser } from "../service/authService.js";

function Signup() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    accountType: "customer",
    providerCategory: "doctor"
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.username.trim() || !form.email.trim()) {
      setError("Full name and email are required.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setStatus("Creating account...");

    try {
      await registerUser({
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.accountType === "serviceProvider" ? "doctor" : "patient",
        providerCategory: form.accountType === "serviceProvider" ? form.providerCategory : ""
      });
      setStatus("Account created successfully");
      navigate("/profile");
    } catch (err) {
      setError(err.message || "Unable to create account");
      setStatus("");
    }
  };

  return (
    <AppShell
      title="Create account"
      subtitle="Choose customer or service provider first, then create your account."
      actionLabel="Sign In"
      actionTo="/login"
    >
      <form className="shell-panel auth-panel" onSubmit={handleSubmit}>
        <div className="booking-grid">
          <div className="fake-field">
            <label>I am registering as</label>
            <select
              value={form.accountType}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  accountType: event.target.value,
                  providerCategory: event.target.value === "serviceProvider" ? current.providerCategory : "doctor"
                }))
              }
            >
              <option value="customer">Customer</option>
              <option value="serviceProvider">Service provider</option>
            </select>
          </div>

          {form.accountType === "serviceProvider" ? (
            <div className="fake-field">
              <label>Service type</label>
              <select
                value={form.providerCategory}
                onChange={(event) => setForm((current) => ({ ...current, providerCategory: event.target.value }))}
              >
                <option value="doctor">Doctor</option>
                <option value="restaurant">Restaurant</option>
                <option value="garage">Garage</option>
                <option value="caterer">Caterer</option>
                <option value="salon">Salon</option>
              </select>
            </div>
          ) : null}

          <div className="fake-field">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Your full name"
              value={form.username}
              onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
            />
          </div>
          <div className="fake-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            />
          </div>
          <div className="fake-field">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label>Password</label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)" }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="At least 6 characters"
              minLength={6}
              required
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            />
          </div>
        </div>

        <div className="panel-actions">
          <button type="submit" className="btn-primary">Create Account</button>
        </div>

        {error ? <p className="muted" style={{ color: "var(--deep-red)" }}>{error}</p> : null}
        {status ? <p className="muted">{status}</p> : null}

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </AppShell>
  );
}

export default Signup;

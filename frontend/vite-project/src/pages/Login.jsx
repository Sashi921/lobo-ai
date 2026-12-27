import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";
import { loginUser } from "../service/authService.js";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("Signing in...");

    try {
      const data = await loginUser(form);
      setStatus("Signed in successfully");
      navigate(data?.user?.role === "merchant" ? "/merchant-dashboard" : "/profile");
    } catch (err) {
      setError(err.message || "Unable to sign in");
      setStatus("");
    }
  };

  return (
    <AppShell
      title="Welcome back"
      subtitle="Sign in to access bookings, profile, and doctor onboarding."
      actionLabel="Create Account"
      actionTo="/signup"
    >
      <form className="shell-panel auth-panel" onSubmit={handleSubmit}>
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
            placeholder="Enter password"
            required
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
        </div>

        <div className="panel-actions">
          <button type="submit" className="btn-primary">Sign In</button>
        </div>

        {error ? <p className="muted" style={{ color: "var(--deep-red)" }}>{error}</p> : null}
        {status ? <p className="muted">{status}</p> : null}

        <p className="auth-footer">
          New user? <Link to="/signup">Create your account</Link>
        </p>
      </form>
    </AppShell>
  );
}

export default Login;

import { Link } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";

function NotFound() {
  return (
    <AppShell
      title="Page not found"
      subtitle="This route does not exist yet. Head back to the marketplace home."
      actionLabel="Go to landing"
      actionTo="/"
    >
      <section className="shell-panel not-found-panel">
        <p className="landing-section-label">404</p>
        <h2>We could not find that page.</h2>
        <p className="muted">Try exploring local services or return to the landing page.</p>
        <Link to="/" className="btn-primary">Back to home</Link>
      </section>
    </AppShell>
  );
}

export default NotFound;

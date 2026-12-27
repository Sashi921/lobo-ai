/* Retro macOS AppShell — replaces the generic page header with a proper Mac-style page wrapper */
import SiteHeader from "./SiteHeader.jsx";

/**
 * AppShell Component
 * Wraps all inner pages with the SiteHeader and a main content area.
 * Removed the "Local marketplace" pill and action button sections
 * so each page controls its own header content cleanly.
 */
function AppShell({ children }) {
  return (
    /* Outer page wrapper — full-height, no padding */
    <div className="page-shell-wrap">
      {/* Site-wide navigation header */}
      <SiteHeader className="app-shell-topbar" />

      {/* Main content area — children control their own layout */}
      <main className="page-shell">
        {children}
      </main>
    </div>
  );
}

export default AppShell;

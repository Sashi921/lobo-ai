import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { clearSession, getSessionUser, isAuthenticated } from "../service/session.js";
import { logoutUser } from "../service/authService.js";
import { VscHome, VscCompass, VscBriefcase, VscAccount, VscSignOut, VscSignIn, VscPersonAdd, VscColorMode } from "react-icons/vsc";
import { MdStorefront, MdEventNote, MdDashboard } from "react-icons/md";

export default function SiteHeader({ onLogoutTo = "/" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getSessionUser();
  const isLoggedIn = isAuthenticated();
  const [isExpanded, setIsExpanded] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem("lobo_theme") || "light");
  
  const handleThemeToggle = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem("lobo_theme", newTheme);
  };

  const handleLogout = async () => {
    try { await logoutUser(); } catch { clearSession(); }
    navigate(onLogoutTo);
  };

  const navItems = [
    { icon: <VscHome size={22} />, label: 'Home', path: "/" },
    { icon: <VscCompass size={22} />, label: 'Explore', path: "/doctors" },
    { icon: <VscBriefcase size={22} />, label: 'Directory', path: "/shops" },
    { icon: <MdStorefront size={22} />, label: 'Host Shop', path: "/host-shop" }
  ];

  const authItems = isLoggedIn ? [
    { icon: <MdEventNote size={22} />, label: 'Bookings', path: "/bookings" },
    ...(user?.role === "merchant" ? [{ icon: <MdDashboard size={22} />, label: 'Studio', path: "/merchant-dashboard" }] : []),
    { icon: <VscAccount size={22} />, label: 'Profile', path: "/profile" },
    { icon: <VscSignOut size={22} />, label: 'Logout', action: handleLogout }
  ] : [
    { icon: <VscSignIn size={22} />, label: 'Login', path: "/login" },
    { icon: <VscPersonAdd size={22} />, label: 'Sign Up', path: "/signup" }
  ];

  return (
    <aside 
      className={`lobo-sidebar ${isExpanded ? 'is-expanded' : ''}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Brand / Logo */}
      <div className="lobo-sidebar-brand">
        <Link to="/" className="lobo-brand-link">
          <div className="mac-dots header-mac-dots" aria-hidden="true" style={{ marginBottom: isExpanded ? '0' : '16px' }}>
            <span className="mac-dot mac-dot-red" />
            <span className="mac-dot mac-dot-yellow" />
            <span className="mac-dot mac-dot-green" />
          </div>
          <span className="lobo-brand-text">LOBO</span>
        </Link>
      </div>

      {/* Main Nav */}
      <nav className="lobo-sidebar-nav">
        {navItems.map((item, idx) => (
          <div key={idx} 
               className={`lobo-nav-item ${location.pathname === item.path ? 'active' : ''}`}
               onClick={() => navigate(item.path)}
               title={!isExpanded ? item.label : ""}
          >
            <div className="lobo-nav-icon">{item.icon}</div>
            <span className="lobo-nav-label">{item.label}</span>
          </div>
        ))}
      </nav>

      {/* Bottom Actions (Theme + Auth) */}
      <div className="lobo-sidebar-bottom">
        <div className="lobo-nav-item" onClick={handleThemeToggle} title={!isExpanded ? "Toggle Theme" : ""}>
          <div className="lobo-nav-icon"><VscColorMode size={22} /></div>
          <span className="lobo-nav-label">Theme</span>
        </div>
        
        {authItems.map((item, idx) => (
          <div key={`auth-${idx}`} 
               className={`lobo-nav-item ${location.pathname === item.path ? 'active' : ''}`}
               onClick={() => item.action ? item.action() : navigate(item.path)}
               title={!isExpanded ? item.label : ""}
          >
            <div className="lobo-nav-icon">{item.icon}</div>
            <span className="lobo-nav-label">{item.label}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
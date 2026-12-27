import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell.jsx";
import { addScheduleSlot, getMySchedule } from "../service/doctorService.js";
import { getSessionUser } from "../service/session.js";

const scheduleDefaults = {
  date: "",
  time: ""
};

const defaultFavorites = [
  { id: "fav-1", name: "Brew House Cafe", category: "Cafe", note: "Recently viewed", to: "/shops" },
  { id: "fav-2", name: "Studio Glow Salon", category: "Salon", note: "Evening slots available", to: "/shops" },
  { id: "fav-3", name: "Craft & Clay Workshop", category: "Workshop", note: "Weekend sessions", to: "/shops" },
  { id: "fav-4", name: "CarePlus Clinic", category: "Healthcare", note: "Quick rebooking", to: "/doctors" },
  { id: "fav-5", name: "Urban Roast Coffee", category: "Cafe", note: "Popular pick", to: "/shops" },
  { id: "fav-6", name: "Zenith Wellness Studio", category: "Wellness", note: "Saved for later", to: "/shops" }
];

const readFavorites = (storageKey) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return defaultFavorites;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultFavorites;
  } catch {
    return defaultFavorites;
  }
};

function Profile() {
  const user = getSessionUser();
  const favoritesKey = `mediflow_favorites_${user?._id || "guest"}`;
  const [scheduleForm, setScheduleForm] = useState(scheduleDefaults);
  const [schedule, setSchedule] = useState([]);
  const [favorites, setFavorites] = useState(() => readFavorites(favoritesKey));
  const [showFavorites, setShowFavorites] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setFavorites(readFavorites(favoritesKey));
  }, [favoritesKey]);

  const handleRemoveFavorite = (id) => {
    setFavorites((current) => {
      const updated = current.filter((item) => item.id !== id);
      localStorage.setItem(favoritesKey, JSON.stringify(updated));
      return updated;
    });
  };

  const handleRestoreFavorites = () => {
    localStorage.setItem(favoritesKey, JSON.stringify(defaultFavorites));
    setFavorites(defaultFavorites);
  };

  const loadSchedule = async () => {
    try {
      const data = await getMySchedule();
      setSchedule(data.schedule || []);
    } catch {
      setSchedule([]);
    }
  };

  useEffect(() => {
    if (user?.role === "doctor") {
      void loadSchedule();
    }
  }, [user?.role]);

  const handleAddSlot = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("Saving availability...");

    try {
      await addScheduleSlot(scheduleForm);
      await loadSchedule();
      setStatus("Availability added successfully");
      setScheduleForm(scheduleDefaults);
    } catch (err) {
      setError(err.message || "Unable to add availability");
      setStatus("");
    }
  };

  return (
    <AppShell
      title="Your profile"
      subtitle="Manage your account, preferences, and provider tools from one place."
    >
      <section className="shell-panel profile-grid">
        <article className="profile-card">
          <h3>Personal Information</h3>
          <p><strong>Name:</strong> {user?.username || "Guest"}</p>
          <p><strong>Email:</strong> {user?.email || "Not signed in"}</p>
          <p><strong>Role:</strong> {user?.role || "patient"}</p>
          <p><strong>User ID:</strong> {user?._id || "N/A"}</p>
        </article>

        <article className="profile-card">
          <h3>Preferences</h3>
          <p>Favorite categories: Cafes, salons, workshops</p>
          <p>Preferred timing: Evenings</p>
          <p>Language: English</p>
          <p>Notifications: Email and SMS</p>
        </article>

        <article className="profile-card">
          <h3>Saved services</h3>
          <p>{favorites.length} {favorites.length === 1 ? "place" : "places"} saved for quick rebooking.</p>
          <p>Recently viewed: {favorites[0]?.name || "None yet"}</p>
          <button
            type="button"
            className="btn-dark"
            aria-expanded={showFavorites}
            onClick={() => setShowFavorites((current) => !current)}
          >
            {showFavorites ? "Hide favorites" : "View favorites"}
          </button>
        </article>

        {showFavorites ? (
          <article className="profile-card" style={{ gridColumn: "1 / -1" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Saved favorites ({favorites.length})</h3>
              <button
                type="button"
                className="btn-dark"
                onClick={() => setShowFavorites(false)}
              >
                Close
              </button>
            </div>

            {favorites.length === 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <p className="muted">No favorites saved yet.</p>
                <button type="button" className="btn-primary" onClick={handleRestoreFavorites}>
                  Restore defaults
                </button>
                <Link to="/shops" className="btn-dark">Browse shops</Link>
              </div>
            ) : (
              <div className="booking-list">
                {favorites.map((item) => (
                  <article key={item.id} className="booking-card">
                    <div>
                      <p className="muted">{item.category}</p>
                      <h3>{item.name}</h3>
                      <p className="muted">{item.note}</p>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <Link to={item.to} className="btn-primary">Open</Link>
                      <button
                        type="button"
                        className="btn-dark"
                        onClick={() => handleRemoveFavorite(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </article>
        ) : null}

        {user?.role === "doctor" ? (
          <article className="profile-card" style={{ gridColumn: "1 / -1" }}>
            <h3>Doctor availability</h3>
            <form onSubmit={handleAddSlot} className="booking-grid">
              <div className="fake-field">
                <label>Date</label>
                <input type="date" value={scheduleForm.date} onChange={(event) => setScheduleForm((current) => ({ ...current, date: event.target.value }))} />
              </div>
              <div className="fake-field">
                <label>Time</label>
                <input type="time" value={scheduleForm.time} onChange={(event) => setScheduleForm((current) => ({ ...current, time: event.target.value }))} />
              </div>
              <div className="panel-actions" style={{ gridColumn: "1 / -1" }}>
                <button className="btn-primary" type="submit">Add slot</button>
              </div>
            </form>

            {status ? <p className="muted">{status}</p> : null}
            {error ? <p className="muted" style={{ color: "var(--deep-red)" }}>{error}</p> : null}

            <div className="booking-list" style={{ marginTop: 20 }}>
              {schedule.map((slot) => (
                <article key={slot.id} className="booking-card">
                  <div>
                    <p className="muted">Date</p>
                    <h3>{slot.date}</h3>
                  </div>
                  <div>
                    <p>{slot.time}</p>
                    <p className="muted">{slot.isBooked ? "Booked" : "Available"}</p>
                  </div>
                </article>
              ))}
            </div>
          </article>
        ) : null}
      </section>
    </AppShell>
  );
}

export default Profile;

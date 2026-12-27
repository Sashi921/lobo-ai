import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteHeader from "../components/SiteHeader.jsx";
import MacWindow from "../components/MacWindow.jsx";
import { getAllShops } from "../service/shopService.js";
import { getSessionUser } from "../service/session.js";

const readFavorites = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function ShopsDirectory() {
  const navigate = useNavigate();
  const user = getSessionUser();
  const favoritesKey = `mediflow_favorites_${user?._id || "guest"}`;

  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedShop, setSelectedShop] = useState(null);
  const [favorites, setFavorites] = useState(() => readFavorites(favoritesKey));

  const fetchShops = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAllShops();
      if (data.success && Array.isArray(data.shops)) {
        setShops(data.shops);
      } else {
        setShops([]);
      }
    } catch (err) {
      setError(err.message || "Unable to load shop directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchShops();
  }, []);

  useEffect(() => {
    setFavorites(readFavorites(favoritesKey));
  }, [favoritesKey]);

  const categories = useMemo(
    () => ["All", ...new Set(shops.map((s) => s.category).filter(Boolean))],
    [shops]
  );

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = shops.filter((shop) => {
      const matchesCategory = selectedCategory === "All" || shop.category === selectedCategory;
      const matchesOffering = Array.isArray(shop.offerings)
        && shop.offerings.some((item) => item.title?.toLowerCase().includes(q));
      const matchesSearch =
        !q
        || shop.brandName?.toLowerCase().includes(q)
        || shop.description?.toLowerCase().includes(q)
        || shop.tagline?.toLowerCase().includes(q)
        || shop.address?.toLowerCase().includes(q)
        || shop.category?.toLowerCase().includes(q)
        || matchesOffering;

      return matchesCategory && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_low") {
        const minA = a.offerings?.length ? Math.min(...a.offerings.map((o) => Number(o.price) || 0)) : Infinity;
        const minB = b.offerings?.length ? Math.min(...b.offerings.map((o) => Number(o.price) || 0)) : Infinity;
        return minA - minB;
      }
      if (sortBy === "offerings") {
        return (b.offerings?.length || 0) - (a.offerings?.length || 0);
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [shops, searchQuery, selectedCategory, sortBy]);

  const isSaved = (shopId) => favorites.some((item) => item.id === `shop-${shopId}`);

  const toggleSaveShop = (shop) => {
    const favId = `shop-${shop._id}`;
    setFavorites((current) => {
      const exists = current.some((item) => item.id === favId);
      const updated = exists
        ? current.filter((item) => item.id !== favId)
        : [
            {
              id: favId,
              name: shop.brandName,
              category: shop.category || "Shop",
              note: shop.address || shop.tagline || "Saved from directory",
              to: "/shops"
            },
            ...current
          ];
      try {
        localStorage.setItem(favoritesKey, JSON.stringify(updated));
      } catch {
        // Ignore storage error
      }
      return updated;
    });
  };

  const handleBookShop = (shop, offering = null) => {
    const chosen = offering || shop.offerings?.[0] || null;
    navigate("/book", {
      state: {
        shopId: shop._id,
        serviceName: chosen ? `${shop.brandName} — ${chosen.title}` : shop.brandName,
        service: shop.category || "Service booking",
        price: Number(chosen?.price) || 0,
        location: shop.address || "Online Store",
        specialization: chosen?.description || shop.tagline || ""
      }
    });
  };

  const getStartingPrice = (shop) => {
    if (!shop.offerings?.length) return null;
    return Math.min(...shop.offerings.map((item) => Number(item.price) || 0));
  };

  return (
    <div className="hs-page">
      <SiteHeader />

      <main className="hs-container">
        {/* Hero */}
        <section className="md-header">
          <div>
            <div className="hs-hero-badge">✦ MARKETPLACE DIRECTORY</div>
            <h1 className="hs-hero-title">Discover Hosted Brands &amp; Shops</h1>
            <p className="hs-hero-subtitle" style={{ marginBottom: 0 }}>
              Explore verified local businesses, compare offerings in INR, save your favorites, and book directly.
            </p>
          </div>
          <div className="md-header-actions">
            <button
              type="button"
              className="mac-btn mac-btn-secondary"
              onClick={() => void fetchShops()}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "↻ Refresh"}
            </button>
            <Link to="/host-shop" className="mac-btn mac-btn-primary">
              ✦ Host Your Shop →
            </Link>
          </div>
        </section>

        {/* Search & Filter Window */}
        <section className="sd-filter-section">
          <MacWindow title="Storefront Search & Navigation" badge={`${filteredShops.length} SHOPS`} className="hs-wizard-window">
            <div className="sd-filter-top">
              <input
                type="text"
                placeholder="🔍 Search brands, services, categories, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="hs-input sd-search-input"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="hs-input sd-sort-select"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_low">Sort: Lowest Price</option>
                <option value="offerings">Sort: Most Services</option>
              </select>
            </div>

            <div className="sd-chip-row">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`mac-chip ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
              {(searchQuery || selectedCategory !== "All") ? (
                <button
                  type="button"
                  className="hs-text-btn"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          </MacWindow>
        </section>

        {/* Loading */}
        {loading ? (
          <div className="md-state-card">
            <p>Loading hosted merchant shops...</p>
          </div>
        ) : null}

        {/* Error */}
        {error ? (
          <div className="mac-alert mac-alert-danger hs-mb">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        ) : null}

        {/* Empty State */}
        {!loading && !error && filteredShops.length === 0 ? (
          <MacWindow title="Shop Directory" badge="EMPTY" className="hs-wizard-window">
            <div className="sd-empty">
              <h3>No hosted shops match your search</h3>
              <p>Try clearing filters or launch your own brand on the directory.</p>
              <div className="sd-empty-actions">
                {(searchQuery || selectedCategory !== "All") ? (
                  <button
                    type="button"
                    className="mac-btn mac-btn-secondary"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("All");
                    }}
                  >
                    Reset Filters
                  </button>
                ) : null}
                <Link to="/host-shop" className="mac-btn mac-btn-primary">
                  Host Your Shop Now →
                </Link>
              </div>
            </div>
          </MacWindow>
        ) : null}

        {/* Shop Cards Grid */}
        {!loading && filteredShops.length > 0 ? (
          <div className="sd-grid">
            {filteredShops.map((shop) => {
              const startingPrice = getStartingPrice(shop);
              const saved = isSaved(shop._id);

              return (
                <MacWindow
                  key={shop._id}
                  title={shop.brandName}
                  badge={shop.retroBadge || shop.category || "VERIFIED"}
                  className="hs-wizard-window sd-card"
                >
                  <div className="sd-card-head">
                    <div className="sd-avatar">
                      {(shop.brandName?.[0] || "S").toUpperCase()}
                    </div>
                    <div className="sd-card-heading">
                      <h3>{shop.brandName}</h3>
                      <p>“{shop.tagline || "Quality services & trusted care"}”</p>
                    </div>
                    <span className="mac-status-online">● Live</span>
                  </div>

                  <div className="hs-preview-tags">
                    <span className="hs-pill-dark">{shop.category || "General"}</span>
                    {startingPrice !== null ? (
                      <span className="hs-pill-soft">From ₹{startingPrice}</span>
                    ) : null}
                    <span className="hs-pill-soft">{shop.offerings?.length || 0} Services</span>
                  </div>

                  <p className="sd-card-desc">{shop.description}</p>

                  {shop.offerings?.length > 0 ? (
                    <div className="sd-offerings-box">
                      <div className="hs-preview-section-title">Key Offerings</div>
                      <div className="sd-offerings-pills">
                        {shop.offerings.slice(0, 3).map((item, idx) => (
                          <span key={idx} className="sd-offering-pill">
                            {item.title} — <strong>₹{Number(item.price) || 0}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  <div className="sd-card-meta">
                    <span>📍 {shop.address || "Online Store"}</span>
                    <span>✉️ {shop.contactEmail || "Not provided"}</span>
                  </div>

                  <div className="sd-card-actions">
                    <button
                      type="button"
                      className="mac-btn mac-btn-primary"
                      onClick={() => handleBookShop(shop)}
                    >
                      Book Now
                    </button>
                    <button
                      type="button"
                      className="mac-btn mac-btn-secondary"
                      onClick={() => setSelectedShop(shop)}
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      className={`sd-save-btn ${saved ? "is-saved" : ""}`}
                      onClick={() => toggleSaveShop(shop)}
                      title={saved ? "Remove from favorites" : "Save to favorites"}
                    >
                      {saved ? "★ Saved" : "☆ Save"}
                    </button>
                  </div>
                </MacWindow>
              );
            })}
          </div>
        ) : null}
      </main>

      {/* Shop Details Modal */}
      {selectedShop ? (
        <div className="sd-modal-backdrop" onClick={() => setSelectedShop(null)}>
          <div className="sd-modal-wrap" onClick={(e) => e.stopPropagation()}>
            <MacWindow
              title={`${selectedShop.brandName} — Storefront`}
              badge={selectedShop.category || "VERIFIED"}
              className="hs-wizard-window"
              actions={
                <button
                  type="button"
                  className="hs-mini-btn"
                  onClick={() => setSelectedShop(null)}
                >
                  Close
                </button>
              }
            >
              <div className="sd-card-head">
                <div className="sd-avatar">
                  {(selectedShop.brandName?.[0] || "S").toUpperCase()}
                </div>
                <div className="sd-card-heading">
                  <h3>{selectedShop.brandName}</h3>
                  <p>“{selectedShop.tagline}”</p>
                </div>
                <span className="mac-status-online">● Live</span>
              </div>

              <p className="sd-modal-desc">{selectedShop.description}</p>

              <div className="md-contact-strip">
                <span>📍 {selectedShop.address || "Online Store"}</span>
                <span>🕒 {selectedShop.businessHours || "Not set"}</span>
                {selectedShop.contactPhone ? <span>📞 {selectedShop.contactPhone}</span> : null}
                {selectedShop.contactEmail ? <span>✉️ {selectedShop.contactEmail}</span> : null}
              </div>

              <div className="hs-preview-section-title">All Offerings ({selectedShop.offerings?.length || 0})</div>
              <div className="sd-modal-offerings">
                {selectedShop.offerings?.map((item, idx) => (
                  <div key={idx} className="sd-modal-offering-row">
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.description || item.category || "Service offering"}</small>
                    </div>
                    <div className="sd-modal-offering-right">
                      <span className="md-price-tag">₹{Number(item.price) || 0}</span>
                      <button
                        type="button"
                        className="mac-btn mac-btn-primary"
                        onClick={() => {
                          setSelectedShop(null);
                          handleBookShop(selectedShop, item);
                        }}
                      >
                        Book
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </MacWindow>
          </div>
        </div>
      ) : null}
    </div>
  );
}

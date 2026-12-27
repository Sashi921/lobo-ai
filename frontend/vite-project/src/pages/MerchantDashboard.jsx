import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader.jsx";
import MacWindow from "../components/MacWindow.jsx";
import { getMyShop, updateShop } from "../service/shopService.js";
import { getMerchantOrders, updateOrderStatus } from "../service/bookingService.js";
import { getSessionUser } from "../service/session.js";

const categoryOptions = [
  "Healthcare & Wellness",
  "Cafes & Restaurants",
  "Beauty, Hair & Spa",
  "Fitness & Personal Training",
  "Retail & Fashion Shop",
  "Art & Creative Studio",
  "Medical & Dental",
  "Garage & Auto Service",
  "Consulting & Professional Services"
];

const badgePresets = [
  "RETRO MAC v1.0",
  "VERIFIED BRAND",
  "TOP RATED STUDIO",
  "FEATURED PICK",
  "LOCAL FAVORITE"
];

const emptyOffering = { title: "", price: "", category: "General", description: "" };

export default function MerchantDashboard() {
  const user = getSessionUser();

  const [shop, setShop] = useState(null);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("storefront");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showAddOffering, setShowAddOffering] = useState(false);
  const [newOffering, setNewOffering] = useState(emptyOffering);

  const [editForm, setEditForm] = useState({
    brandName: "",
    tagline: "",
    category: "Healthcare & Wellness",
    description: "",
    address: "",
    contactEmail: "",
    contactPhone: "",
    businessHours: "",
    retroBadge: "VERIFIED BRAND"
  });

  const syncForm = (s) => {
    setEditForm({
      brandName: s.brandName || "",
      tagline: s.tagline || "",
      category: s.category || "Healthcare & Wellness",
      description: s.description || "",
      address: s.address || "",
      contactEmail: s.contactEmail || "",
      contactPhone: s.contactPhone || "",
      businessHours: s.businessHours || "",
      retroBadge: s.retroBadge || "VERIFIED BRAND"
    });
  };

  const fetchMerchantShop = async () => {
    setLoading(true);
    setError("");
    try {
      const [shopRes, ordersRes] = await Promise.all([
        getMyShop(),
        getMerchantOrders().catch(() => ({ orders: [] }))
      ]);
      if (shopRes.success && shopRes.shop) {
        setShop(shopRes.shop);
        syncForm(shopRes.shop);
      }
      setOrders(Array.isArray(ordersRes?.orders) ? ordersRes.orders : []);
    } catch (err) {
      setError(err.message || "Failed to load your merchant shop profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleOrderStatus = async (confirmationId, nextStatus) => {
    setUpdating(true);
    setMessage("");
    setError("");
    try {
      const data = await updateOrderStatus(confirmationId, nextStatus);
      if (data.success) {
        setOrders((current) =>
          current.map((order) =>
            order.confirmationId === confirmationId ? { ...order, status: nextStatus } : order
          )
        );
        setMessage(`Order ${confirmationId} marked as ${nextStatus}.`);
      }
    } catch (err) {
      setError(err.message || "Failed to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    void fetchMerchantShop();
  }, []);

  const stats = useMemo(() => {
    const items = shop?.offerings || [];
    const prices = items.map((i) => Number(i.price) || 0);
    const revenue = orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + (Number(o.price) || 0), 0);
    return {
      count: items.length,
      min: prices.length ? Math.min(...prices) : 0,
      avg: prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0,
      ordersCount: orders.length,
      revenue
    };
  }, [shop?.offerings, orders]);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setMessage("");
    setError("");

    try {
      const data = await updateShop(editForm);
      if (data.success) {
        setShop(data.shop);
        syncForm(data.shop);
        setMessage("Brand profile updated successfully!");
        setIsEditing(false);
      }
    } catch (err) {
      setError(err.message || "Failed to update shop details.");
    } finally {
      setUpdating(false);
    }
  };

  const handleAddOffering = async (e) => {
    e.preventDefault();
    if (!newOffering.title.trim()) {
      setError("Please enter a service or product title.");
      return;
    }

    setUpdating(true);
    setMessage("");
    setError("");

    const nextOfferings = [
      ...(shop?.offerings || []),
      {
        title: newOffering.title.trim(),
        price: Math.max(0, Number(newOffering.price) || 0),
        category: newOffering.category.trim() || "General",
        description: newOffering.description.trim()
      }
    ];

    try {
      const data = await updateShop({ offerings: nextOfferings });
      if (data.success) {
        setShop(data.shop);
        setNewOffering(emptyOffering);
        setShowAddOffering(false);
        setMessage("New offering added to your storefront!");
      }
    } catch (err) {
      setError(err.message || "Failed to add offering.");
    } finally {
      setUpdating(false);
    }
  };

  const handleRemoveOffering = async (index) => {
    if (!shop?.offerings || shop.offerings.length <= 1) {
      setError("Keep at least one offering on your storefront.");
      return;
    }
    const target = shop.offerings[index];
    if (!window.confirm(`Remove "${target.title}" from your storefront?`)) return;

    setUpdating(true);
    setMessage("");
    setError("");

    const nextOfferings = shop.offerings.filter((_, idx) => idx !== index);
    try {
      const data = await updateShop({ offerings: nextOfferings });
      if (data.success) {
        setShop(data.shop);
        setMessage(`Removed "${target.title}"`);
      }
    } catch (err) {
      setError(err.message || "Failed to remove offering.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="hs-page">
      <SiteHeader />

      <main className="hs-container">
        {/* Top Hero */}
        <section className="md-header">
          <div>
            <div className="hs-hero-badge">✦ MERCHANT CONTROL CENTER</div>
            <h1 className="hs-hero-title">Merchant Studio &amp; Brand Manager</h1>
            <p className="hs-hero-subtitle" style={{ marginBottom: 0 }}>
              Manage your live brand profile, contact info, operating hours, and service offerings from one place.
            </p>
          </div>
          <div className="md-header-actions">
            <Link to="/shops" className="mac-btn mac-btn-secondary">
              🌐 View Directory
            </Link>
            <button
              type="button"
              className="mac-btn mac-btn-primary"
              onClick={() => {
                setError("");
                setIsEditing((prev) => !prev);
              }}
              disabled={!shop}
            >
              {isEditing ? "Close Editor" : "✏️ Edit Brand Info"}
            </button>
          </div>
        </section>

        {/* Loading */}
        {loading ? (
          <div className="md-state-card">
            <p>Loading your merchant workspace...</p>
          </div>
        ) : null}

        {/* Alerts */}
        {error && shop ? (
          <div className="mac-alert mac-alert-danger hs-mb">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        ) : null}

        {message ? (
          <div className="mac-alert mac-alert-success hs-mb">
            <span>✓</span>
            <span>{message}</span>
          </div>
        ) : null}

        {/* No Shop Error */}
        {!loading && error && !shop ? (
          <MacWindow title="Merchant Status" badge="NOT FOUND">
            <div className="mac-alert mac-alert-danger hs-mb">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
            <Link to="/host-shop" className="mac-btn mac-btn-primary">
              Host Your Shop Now →
            </Link>
          </MacWindow>
        ) : null}

        {/* Main Workspace */}
        {!loading && shop ? (
          <div className="md-layout">
            {/* LEFT COLUMN: Profile + Metrics */}
            <aside className="md-sidebar">
              <MacWindow title="Merchant Profile" badge={shop.retroBadge || "VERIFIED BRAND"} className="hs-wizard-window">
                <div className="md-profile-head">
                  <div className="md-avatar">
                    {(shop.brandName?.[0] || "S").toUpperCase()}
                  </div>
                  <h2 className="md-brand-name">{shop.brandName}</h2>
                  <p className="md-tagline">“{shop.tagline}”</p>
                  <span className="hs-pill-dark">{shop.category}</span>
                </div>

                <div className="md-meta-list">
                  <div className="md-meta-row">
                    <span>Owner</span>
                    <strong>{user?.username || shop.owner?.username || "Merchant"}</strong>
                  </div>
                  <div className="md-meta-row">
                    <span>Status</span>
                    <strong className="mac-status-online">● Active &amp; Live</strong>
                  </div>
                  <div className="md-meta-row">
                    <span>Verification</span>
                    <strong className="md-verified">✓ Verified Merchant</strong>
                  </div>
                  <div className="md-meta-row">
                    <span>Hours</span>
                    <strong>{shop.businessHours || "Not set"}</strong>
                  </div>
                </div>

                <div className="md-sidebar-actions">
                  <button
                    type="button"
                    className="mac-btn mac-btn-primary"
                    onClick={() => setIsEditing((prev) => !prev)}
                  >
                    {isEditing ? "Cancel Edit" : "✏️ Edit Brand Info"}
                  </button>
                  <button
                    type="button"
                    className="mac-btn mac-btn-secondary"
                    onClick={() => void fetchMerchantShop()}
                    disabled={loading}
                  >
                    ↻ Refresh Data
                  </button>
                </div>
              </MacWindow>

              <MacWindow title="Metrics & Performance" badge="ANALYTICS" className="hs-wizard-window">
                <div className="md-metrics-grid">
                  <div className="md-metric-box">
                    <span className="md-metric-value">{stats.count}</span>
                    <span className="md-metric-label">Active Services</span>
                  </div>
                  <div className="md-metric-box">
                    <span className="md-metric-value">{stats.ordersCount}</span>
                    <span className="md-metric-label">Orders</span>
                  </div>
                  <div className="md-metric-box">
                    <span className="md-metric-value">₹{stats.revenue}</span>
                    <span className="md-metric-label">Revenue</span>
                  </div>
                  <div className="md-metric-box">
                    <span className="md-metric-value">₹{stats.avg}</span>
                    <span className="md-metric-label">Avg Price</span>
                  </div>
                </div>
              </MacWindow>
            </aside>

            {/* RIGHT COLUMN: Tabs + Edit Mode or Storefront or Incoming Orders */}
            <section className="md-main">
              {!isEditing ? (
                <div className="md-tabs-bar">
                  <button
                    type="button"
                    className={`mac-chip ${activeTab === "storefront" ? "active" : ""}`}
                    onClick={() => setActiveTab("storefront")}
                  >
                    Storefront &amp; Offerings ({stats.count})
                  </button>
                  <button
                    type="button"
                    className={`mac-chip ${activeTab === "orders" ? "active" : ""}`}
                    onClick={() => setActiveTab("orders")}
                  >
                    Incoming Orders ({stats.ordersCount})
                  </button>
                </div>
              ) : null}

              {isEditing ? (
                <MacWindow title="Edit Brand Profile" badge="EDITOR MODE" className="hs-wizard-window">
                  <form onSubmit={handleSaveUpdate} className="hs-step-panel">
                    <div className="hs-grid-2">
                      <div className="hs-field">
                        <label className="hs-label">Brand / Shop Name *</label>
                        <input
                          type="text"
                          name="brandName"
                          value={editForm.brandName}
                          onChange={handleEditChange}
                          className="hs-input"
                          required
                        />
                      </div>
                      <div className="hs-field">
                        <label className="hs-label">Category *</label>
                        <select
                          name="category"
                          value={editForm.category}
                          onChange={handleEditChange}
                          className="hs-input"
                        >
                          {categoryOptions.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="hs-grid-2">
                      <div className="hs-field">
                        <label className="hs-label">Brand Tagline</label>
                        <input
                          type="text"
                          name="tagline"
                          value={editForm.tagline}
                          onChange={handleEditChange}
                          className="hs-input"
                        />
                      </div>
                      <div className="hs-field">
                        <label className="hs-label">Storefront Badge</label>
                        <select
                          name="retroBadge"
                          value={editForm.retroBadge}
                          onChange={handleEditChange}
                          className="hs-input"
                        >
                          {badgePresets.map((badge) => (
                            <option key={badge} value={badge}>{badge}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="hs-field">
                      <label className="hs-label">Description</label>
                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleEditChange}
                        rows={4}
                        className="hs-input hs-textarea"
                      />
                    </div>

                    <div className="hs-grid-2">
                      <div className="hs-field">
                        <label className="hs-label">Address / Location</label>
                        <input
                          type="text"
                          name="address"
                          value={editForm.address}
                          onChange={handleEditChange}
                          className="hs-input"
                        />
                      </div>
                      <div className="hs-field">
                        <label className="hs-label">Operating Hours</label>
                        <input
                          type="text"
                          name="businessHours"
                          value={editForm.businessHours}
                          onChange={handleEditChange}
                          className="hs-input"
                        />
                      </div>
                    </div>

                    <div className="hs-grid-2">
                      <div className="hs-field">
                        <label className="hs-label">Contact Phone</label>
                        <input
                          type="text"
                          name="contactPhone"
                          value={editForm.contactPhone}
                          onChange={handleEditChange}
                          className="hs-input"
                        />
                      </div>
                      <div className="hs-field">
                        <label className="hs-label">Contact Email</label>
                        <input
                          type="email"
                          name="contactEmail"
                          value={editForm.contactEmail}
                          onChange={handleEditChange}
                          className="hs-input"
                        />
                      </div>
                    </div>

                    <div className="hs-actions">
                      <button
                        type="button"
                        className="mac-btn mac-btn-secondary"
                        onClick={() => {
                          syncForm(shop);
                          setIsEditing(false);
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="mac-btn mac-btn-success"
                        disabled={updating}
                      >
                        {updating ? "Saving Changes..." : "✓ Save Brand Details"}
                      </button>
                    </div>
                  </form>
                </MacWindow>
              ) : activeTab === "orders" ? (
                <MacWindow
                  title={`${shop.brandName} — Incoming Orders`}
                  badge={`${orders.length} TOTAL`}
                  className="hs-wizard-window"
                >
                  {orders.length === 0 ? (
                    <div className="sd-empty">
                      <h3>No customer orders yet</h3>
                      <p>When a customer books your shop from Directory or Explore, it will show up here live.</p>
                      <Link to="/shops" className="mac-btn mac-btn-secondary">
                        View Your Shop in Directory →
                      </Link>
                    </div>
                  ) : (
                    <div className="md-orders-list">
                      {orders.map((order) => {
                        const st = String(order.status || "pending").toLowerCase();
                        return (
                          <article key={order._id || order.confirmationId} className="md-order-card">
                            <div className="md-order-head">
                              <div>
                                <strong>{order.serviceName || order.service}</strong>
                                <small>{order.confirmationId} • {order.appointmentDate ? String(order.appointmentDate).slice(0, 10) : "Date TBD"} at {order.appointmentTime || "Time TBD"}</small>
                              </div>
                              <span className={`status-badge status-${st}`}>● {st}</span>
                            </div>

                            <div className="md-order-meta">
                              <span>👤 {order.customerName}</span>
                              <span>📞 {order.customerPhone}</span>
                              <span>✉️ {order.customerEmail}</span>
                              <span>💰 ₹{Number(order.price) || 0} ({order.paymentMethod === "instant_upi" ? "Online Instant" : "Pay at Venue"})</span>
                            </div>

                            <div className="md-order-actions">
                              {st !== "confirmed" && st !== "completed" ? (
                                <button
                                  type="button"
                                  className="mac-btn mac-btn-primary"
                                  disabled={updating}
                                  onClick={() => void handleOrderStatus(order.confirmationId, "confirmed")}
                                >
                                  Confirm
                                </button>
                              ) : null}
                              {st !== "completed" && st !== "cancelled" ? (
                                <button
                                  type="button"
                                  className="mac-btn mac-btn-success"
                                  disabled={updating}
                                  onClick={() => void handleOrderStatus(order.confirmationId, "completed")}
                                >
                                  Mark Completed
                                </button>
                              ) : null}
                              {st !== "cancelled" && st !== "completed" ? (
                                <button
                                  type="button"
                                  className="hs-mini-btn is-danger"
                                  disabled={updating}
                                  onClick={() => void handleOrderStatus(order.confirmationId, "cancelled")}
                                >
                                  Cancel Order
                                </button>
                              ) : null}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </MacWindow>
              ) : (
                <MacWindow
                  title={`${shop.brandName} — Storefront Preview`}
                  badge="LIVE BRAND STORE"
                  className="hs-wizard-window"
                >
                  <div className="md-store-hero">
                    <div>
                      <h3 className="md-store-title">{shop.brandName}</h3>
                      <p className="md-store-desc">{shop.description}</p>
                    </div>
                    <span className="hs-pill-soft">{shop.category}</span>
                  </div>

                  <div className="md-contact-strip">
                    <span>📍 {shop.address || "Online / Local Store"}</span>
                    <span>📞 {shop.contactPhone || "Not provided"}</span>
                    <span>✉️ {shop.contactEmail || "Not provided"}</span>
                    <span>🕒 {shop.businessHours || "Hours not set"}</span>
                  </div>

                  {/* Offerings Section */}
                  <div className="md-offerings-head">
                    <div className="md-offerings-title-row">
                      <h4>Featured Offerings &amp; Services</h4>
                      <span className="hs-stats-pill">{shop.offerings?.length || 0} Listed</span>
                    </div>
                    <button
                      type="button"
                      className="mac-btn mac-btn-primary"
                      onClick={() => setShowAddOffering((prev) => !prev)}
                    >
                      {showAddOffering ? "Close" : "+ Add Offering"}
                    </button>
                  </div>

                  {/* Quick Add Offering Form */}
                  {showAddOffering ? (
                    <form onSubmit={handleAddOffering} className="hs-offering-card md-add-offering-form">
                      <div className="hs-grid-3">
                        <div className="hs-field">
                          <label className="hs-label">Title *</label>
                          <input
                            type="text"
                            placeholder="e.g. Dental Checkup"
                            value={newOffering.title}
                            onChange={(e) => setNewOffering((p) => ({ ...p, title: e.target.value }))}
                            className="hs-input"
                            required
                          />
                        </div>
                        <div className="hs-field">
                          <label className="hs-label">Price (INR ₹) *</label>
                          <input
                            type="number"
                            min="0"
                            placeholder="499"
                            value={newOffering.price}
                            onChange={(e) => setNewOffering((p) => ({ ...p, price: e.target.value }))}
                            className="hs-input"
                            required
                          />
                        </div>
                        <div className="hs-field">
                          <label className="hs-label">Tag</label>
                          <input
                            type="text"
                            placeholder="Package / Standard"
                            value={newOffering.category}
                            onChange={(e) => setNewOffering((p) => ({ ...p, category: e.target.value }))}
                            className="hs-input"
                          />
                        </div>
                      </div>
                      <div className="hs-field hs-mt-sm">
                        <input
                          type="text"
                          placeholder="Short description (optional)"
                          value={newOffering.description}
                          onChange={(e) => setNewOffering((p) => ({ ...p, description: e.target.value }))}
                          className="hs-input"
                        />
                      </div>
                      <div className="md-add-offering-actions">
                        <button type="submit" className="mac-btn mac-btn-success" disabled={updating}>
                          {updating ? "Adding..." : "Save Offering"}
                        </button>
                      </div>
                    </form>
                  ) : null}

                  <div className="md-offerings-grid">
                    {shop.offerings?.map((item, idx) => (
                      <article key={idx} className="md-offering-card">
                        <div className="md-offering-card-top">
                          <h5>{item.title}</h5>
                          <span className="md-price-tag">₹{Number(item.price) || 0}</span>
                        </div>
                        <p className="md-offering-desc">
                          {item.description || "Custom brand offering"}
                        </p>
                        <div className="md-offering-card-foot">
                          <span className="hs-pill-soft">{item.category || "General"}</span>
                          <button
                            type="button"
                            className="hs-mini-btn is-danger"
                            disabled={updating}
                            onClick={() => void handleRemoveOffering(idx)}
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </MacWindow>
              )}
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader.jsx";
import MacWindow from "../components/MacWindow.jsx";
import { createShop, getMyShop } from "../service/shopService.js";
import { getSessionUser, setSession, isAuthenticated } from "../service/session.js";

const DRAFT_KEY = "mediflow_host_shop_draft";

const categoryOptions = [
  { id: "Healthcare & Wellness", icon: "🩺" },
  { id: "Cafes & Restaurants", icon: "☕" },
  { id: "Beauty, Hair & Spa", icon: "💇" },
  { id: "Fitness & Personal Training", icon: "🏋️" },
  { id: "Retail & Fashion Shop", icon: "🛍️" },
  { id: "Art & Creative Studio", icon: "🎨" },
  { id: "Medical & Dental", icon: "🦷" },
  { id: "Garage & Auto Service", icon: "🔧" },
  { id: "Consulting & Professional Services", icon: "💼" }
];

const badgePresets = [
  "RETRO MAC v1.0",
  "VERIFIED BRAND",
  "TOP RATED STUDIO",
  "FEATURED PICK",
  "LOCAL FAVORITE"
];

const hourPresets = [
  "Mon - Sat: 9:00 AM - 7:00 PM",
  "Daily: 10:00 AM - 10:00 PM",
  "Mon - Fri: 8:30 AM - 6:00 PM",
  "Open 24/7"
];

const shopTemplates = [
  {
    label: "☕ Cafe",
    data: {
      brandName: "Brew House Roasters",
      category: "Cafes & Restaurants",
      tagline: "Single-origin coffee & slow mornings",
      description: "Artisanal espresso bar with freshly baked sourdough, cold brews, and a quiet WiFi-ready lounge for work and meetups.",
      businessHours: "Daily: 10:00 AM - 10:00 PM",
      retroBadge: "LOCAL FAVORITE",
      offerings: [
        { title: "Signature Cold Brew & Toast", price: 380, description: "House-roasted brew paired with avocado sourdough", category: "Drinks" },
        { title: "Quiet Work Desk Pass (3 hrs)", price: 450, description: "Reserved corner seat + unlimited filter coffee", category: "Workspace" }
      ]
    }
  },
  {
    label: "💇 Salon",
    data: {
      brandName: "Style Loft Studio",
      category: "Beauty, Hair & Spa",
      tagline: "Precision cuts & organic hair care",
      description: "Modern grooming and spa salon offering eco-friendly treatments, styling, and relaxing evening appointments.",
      businessHours: "Mon - Sat: 9:00 AM - 7:00 PM",
      retroBadge: "TOP RATED STUDIO",
      offerings: [
        { title: "Signature Haircut & Styling", price: 899, description: "Consultation, wash, cut, and blow-dry finish", category: "Hair" },
        { title: "Organic Glow Facial", price: 1499, description: "Deep cleanse and hydration session", category: "Spa" }
      ]
    }
  },
  {
    label: "🩺 Clinic",
    data: {
      brandName: "CarePlus Wellness",
      category: "Healthcare & Wellness",
      tagline: "Trusted care with instant slot booking",
      description: "Patient-first clinic providing preventive checkups, specialist consultations, and seamless follow-up scheduling.",
      businessHours: "Mon - Fri: 8:30 AM - 6:00 PM",
      retroBadge: "VERIFIED BRAND",
      offerings: [
        { title: "General Consultation", price: 600, description: "30-minute in-person doctor consultation", category: "Consultation" },
        { title: "Full Health Checkup", price: 1999, description: "Comprehensive diagnostic & wellness screening", category: "Package" }
      ]
    }
  },
  {
    label: "🎨 Studio",
    data: {
      brandName: "Clay & Craft Workshop",
      category: "Art & Creative Studio",
      tagline: "Hands-on pottery & weekend art sessions",
      description: "Beginner-friendly creative space hosting pottery, painting, and DIY craft workshops with all materials included.",
      businessHours: "Daily: 10:00 AM - 10:00 PM",
      retroBadge: "FEATURED PICK",
      offerings: [
        { title: "Wheel Pottery Intro Session", price: 1200, description: "2-hour guided session + firing included", category: "Workshop" },
        { title: "Weekend Couple Craft Pass", price: 2200, description: "Private table with clay, glaze & refreshments", category: "Package" }
      ]
    }
  }
];

const buildInitialForm = (user) => {
  const defaults = {
    brandName: "",
    category: "Healthcare & Wellness",
    tagline: "Custom craftsmanship & premium customer care",
    description: "Welcome to our shop! We provide tailored services and quality products with reliable booking.",
    address: "Park Street, Kolkata",
    contactEmail: user?.email || "",
    contactPhone: "+91 98765 43210",
    businessHours: "Mon - Sat: 9:00 AM - 7:00 PM",
    retroBadge: "VERIFIED BRAND",
    offerings: [
      { title: "Consultation / Initial Service", price: 500, description: "Professional 1-on-1 service session", category: "Services" },
      { title: "Premium Brand Package", price: 1499, description: "Complete service execution & priority support", category: "Packages" }
    ]
  };

  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (!saved) return defaults;
    const parsed = JSON.parse(saved);
    return {
      ...defaults,
      ...parsed,
      offerings: Array.isArray(parsed.offerings) && parsed.offerings.length > 0 ? parsed.offerings : defaults.offerings
    };
  } catch {
    return defaults;
  }
};

export default function HostShop() {
  const navigate = useNavigate();
  const user = getSessionUser();
  const loggedIn = isAuthenticated();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [existingShop, setExistingShop] = useState(null);
  const [draftSavedAt, setDraftSavedAt] = useState("");
  const [formData, setFormData] = useState(() => buildInitialForm(user));

  // Detect if user already owns a shop
  useEffect(() => {
    if (!loggedIn) return;
    let active = true;
    getMyShop()
      .then((res) => {
        if (active && res?.shop) {
          setExistingShop(res.shop);
        }
      })
      .catch(() => {
        // No shop yet — expected for new merchants
      });
    return () => {
      active = false;
    };
  }, [loggedIn]);

  // Auto-save draft locally
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
      setDraftSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    } catch {
      // Storage unavailable
    }
  }, [formData]);

  // Readiness progress calculation
  const readiness = useMemo(() => {
    const checks = [
      { label: "Brand name", done: Boolean(formData.brandName.trim()) },
      { label: "Category & tagline", done: Boolean(formData.category && formData.tagline.trim()) },
      { label: "Description (20+ chars)", done: formData.description.trim().length >= 20 },
      { label: "Contact email or phone", done: Boolean(formData.contactEmail.trim() || formData.contactPhone.trim()) },
      { label: "At least 1 valid offering", done: formData.offerings.some((o) => o.title.trim() && Number(o.price) >= 0) }
    ];
    const doneCount = checks.filter((c) => c.done).length;
    return {
      checks,
      percent: Math.round((doneCount / checks.length) * 100)
    };
  }, [formData]);

  const offeringStats = useMemo(() => {
    const prices = formData.offerings.map((o) => Number(o.price) || 0);
    const avg = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;
    const min = prices.length ? Math.min(...prices) : 0;
    return { count: formData.offerings.length, avg, min };
  }, [formData.offerings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const applyTemplate = (tpl) => {
    setError("");
    setFormData((prev) => ({
      ...prev,
      ...tpl.data,
      contactEmail: prev.contactEmail || user?.email || ""
    }));
  };

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setFormData(buildInitialForm(user));
    setStep(1);
    setError("");
  };

  const handleOfferingChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = prev.offerings.map((item, idx) =>
        idx === index
          ? { ...item, [field]: field === "price" ? (value === "" ? "" : Number(value)) : value }
          : item
      );
      return { ...prev, offerings: updated };
    });
  };

  const addOffering = () => {
    setFormData((prev) => ({
      ...prev,
      offerings: [
        ...prev.offerings,
        { title: "", price: 499, description: "", category: "General" }
      ]
    }));
  };

  const duplicateOffering = (index) => {
    setFormData((prev) => {
      const copy = { ...prev.offerings[index], title: `${prev.offerings[index].title} (Copy)` };
      const next = [...prev.offerings];
      next.splice(index + 1, 0, copy);
      return { ...prev, offerings: next };
    });
  };

  const removeOffering = (index) => {
    setFormData((prev) => ({
      ...prev,
      offerings: prev.offerings.filter((_, i) => i !== index)
    }));
  };

  const goNext = (targetStep) => {
    setError("");
    if (step === 1 && !formData.brandName.trim()) {
      setError("Please enter your Official Brand / Shop Name to continue.");
      return;
    }
    if (targetStep === 3 && !formData.contactEmail.trim() && !formData.contactPhone.trim()) {
      setError("Please provide at least a contact email or phone number.");
      return;
    }
    setStep(targetStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!loggedIn) {
      setError("Please sign in or create an account before launching your merchant shop.");
      return;
    }

    if (!formData.brandName.trim()) {
      setStep(1);
      setError("Brand name is required.");
      return;
    }

    const cleanedOfferings = formData.offerings
      .filter((item) => item.title && item.title.trim())
      .map((item) => ({
        title: item.title.trim(),
        price: Math.max(0, Number(item.price) || 0),
        description: (item.description || "").trim(),
        category: (item.category || "General").trim()
      }));

    if (cleanedOfferings.length === 0) {
      setError("Add at least one service or product with a title before launching.");
      return;
    }

    setLoading(true);
    try {
      await createShop({
        ...formData,
        brandName: formData.brandName.trim(),
        offerings: cleanedOfferings
      });
      localStorage.removeItem(DRAFT_KEY);
      setSuccessMsg("Shop launched successfully! Redirecting to your Merchant Dashboard...");

      if (user) {
        setSession({ user: { ...user, role: "merchant" } });
      }

      setTimeout(() => {
        navigate("/merchant-dashboard");
      }, 1200);
    } catch (err) {
      setError(err.message || "Failed to create shop. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const stepsMeta = [
    { id: 1, label: "Brand Basics" },
    { id: 2, label: "Store & Contact" },
    { id: 3, label: "Offerings & Launch" }
  ];

  return (
    <div className="hs-page">
      <SiteHeader />

      <main className="hs-container">
        {/* Hero Header */}
        <section className="hs-hero">
          <div className="hs-hero-badge">✦ MERCHANT STUDIO</div>
          <h1 className="hs-hero-title">Host Your Shop &amp; Brand</h1>
          <p className="hs-hero-subtitle">
            Build your custom storefront, showcase services with transparent pricing, and start accepting customer bookings in minutes.
          </p>

          <div className="hs-highlights">
            <div className="hs-highlight-item">
              <span>⚡</span>
              <div>
                <strong>Live in 3 Steps</strong>
                <small>Auto-saved draft &amp; instant preview</small>
              </div>
            </div>
            <div className="hs-highlight-item">
              <span>🏪</span>
              <div>
                <strong>Public Directory</strong>
                <small>Listed immediately on /shops</small>
              </div>
            </div>
            <div className="hs-highlight-item">
              <span>✓</span>
              <div>
                <strong>Merchant Dashboard</strong>
                <small>Update prices &amp; services anytime</small>
              </div>
            </div>
          </div>
        </section>

        {/* Existing Shop Notice */}
        {existingShop ? (
          <div className="hs-existing-banner">
            <div>
              <strong>Your shop “{existingShop.brandName}” is already live!</strong>
              <p>You can manage offerings and details from your Merchant Dashboard.</p>
            </div>
            <div className="hs-existing-actions">
              <Link to="/merchant-dashboard" className="mac-btn mac-btn-primary">
                Open Dashboard →
              </Link>
              <Link to="/shops" className="mac-btn mac-btn-secondary">
                View Directory
              </Link>
            </div>
          </div>
        ) : null}

        {/* Main 2-Column Workspace */}
        <div className="hs-layout">
          {/* LEFT: 3-Step Wizard */}
          <MacWindow
            title="Merchant Account Wizard — Host Your Shop"
            badge={`STEP ${step} OF 3`}
            className="hs-wizard-window"
          >
            {error ? (
              <div className="mac-alert mac-alert-danger hs-mb">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            ) : null}

            {successMsg ? (
              <div className="mac-alert mac-alert-success hs-mb">
                <span>🎉</span>
                <span>{successMsg}</span>
              </div>
            ) : null}

            {!loggedIn ? (
              <div className="mac-alert mac-alert-warning hs-mb">
                <span>ℹ️</span>
                <span>
                  Please <Link to="/login" className="hs-inline-link">Login</Link> or{" "}
                  <Link to="/signup" className="hs-inline-link">Sign Up</Link> before launching your shop.
                </span>
              </div>
            ) : null}

            {/* Stepper */}
            <div className="hs-stepper">
              {stepsMeta.map((s, idx) => {
                const isDone = step > s.id;
                const isCurrent = step === s.id;
                return (
                  <div key={s.id} className="hs-stepper-segment">
                    <button
                      type="button"
                      className={`hs-step-btn ${isCurrent ? "is-current" : ""} ${isDone ? "is-done" : ""}`}
                      onClick={() => (s.id <= step ? setStep(s.id) : goNext(s.id))}
                    >
                      <span className="hs-step-num">{isDone ? "✓" : s.id}</span>
                      <span className="hs-step-label">{s.label}</span>
                    </button>
                    {idx < stepsMeta.length - 1 ? (
                      <div className={`hs-step-line ${step > s.id ? "is-done" : ""}`} />
                    ) : null}
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="hs-form">
              {/* STEP 1 */}
              {step === 1 ? (
                <div className="hs-step-panel">
                  <div className="hs-step-header">
                    <div>
                      <h3>Define Your Brand Profile</h3>
                      <p>Pick a quick template or fill in your own brand identity.</p>
                    </div>
                    <button type="button" className="hs-text-btn" onClick={clearDraft}>
                      Reset Draft
                    </button>
                  </div>

                  {/* Quick-Start Templates */}
                  <div className="hs-template-row">
                    <span className="hs-sub-label">Quick start:</span>
                    {shopTemplates.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        className="hs-template-chip"
                        onClick={() => applyTemplate(tpl)}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>

                  <div className="hs-field">
                    <label className="hs-label">Official Brand / Shop Name *</label>
                    <input
                      type="text"
                      name="brandName"
                      value={formData.brandName}
                      onChange={handleChange}
                      placeholder="e.g. Apex Wellness Studio or Brew House Cafe"
                      required
                      className="hs-input"
                    />
                    <small className="hs-help">Shown as the main storefront title on the directory.</small>
                  </div>

                  <div className="hs-field">
                    <label className="hs-label">Industry / Business Category *</label>
                    <div className="hs-cat-grid">
                      {categoryOptions.map((cat) => {
                        const active = formData.category === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            className={`hs-cat-chip ${active ? "is-active" : ""}`}
                            onClick={() => setFormData((prev) => ({ ...prev, category: cat.id }))}
                          >
                            <span>{cat.icon}</span>
                            <span>{cat.id}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="hs-grid-2">
                    <div className="hs-field">
                      <label className="hs-label">Brand Tagline</label>
                      <input
                        type="text"
                        name="tagline"
                        value={formData.tagline}
                        onChange={handleChange}
                        placeholder="Short catchy line under your shop name"
                        className="hs-input"
                      />
                    </div>

                    <div className="hs-field">
                      <label className="hs-label">Storefront Badge</label>
                      <select
                        name="retroBadge"
                        value={formData.retroBadge}
                        onChange={handleChange}
                        className="hs-input"
                      >
                        {badgePresets.map((badge) => (
                          <option key={badge} value={badge}>{badge}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="hs-actions hs-actions-end">
                    <span className="hs-draft-note">
                      {draftSavedAt ? `Draft saved at ${draftSavedAt}` : ""}
                    </span>
                    <button type="button" className="mac-btn mac-btn-primary" onClick={() => goNext(2)}>
                      Next: Store Details →
                    </button>
                  </div>
                </div>
              ) : null}

              {/* STEP 2 */}
              {step === 2 ? (
                <div className="hs-step-panel">
                  <div className="hs-step-header">
                    <div>
                      <h3>Store Description &amp; Contact Info</h3>
                      <p>Help customers understand your brand and reach you quickly.</p>
                    </div>
                  </div>

                  <div className="hs-field">
                    <div className="hs-label-row">
                      <label className="hs-label">Brand Description &amp; Vision</label>
                      <small className="hs-help">{formData.description.length}/300</small>
                    </div>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      maxLength={300}
                      rows={4}
                      placeholder="Describe what makes your brand unique..."
                      className="hs-input hs-textarea"
                    />
                  </div>

                  <div className="hs-grid-2">
                    <div className="hs-field">
                      <label className="hs-label">Physical Address / Area</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="e.g. Park Street, Kolkata or Online Store"
                        className="hs-input"
                      />
                    </div>
                    <div className="hs-field">
                      <label className="hs-label">Business Contact Email *</label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleChange}
                        placeholder="contact@yourbrand.com"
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
                        value={formData.contactPhone}
                        onChange={handleChange}
                        placeholder="+91 98765 43210"
                        className="hs-input"
                      />
                    </div>
                    <div className="hs-field">
                      <label className="hs-label">Business Operating Hours</label>
                      <input
                        type="text"
                        name="businessHours"
                        value={formData.businessHours}
                        onChange={handleChange}
                        placeholder="Mon - Sat: 9:00 AM - 7:00 PM"
                        className="hs-input"
                      />
                    </div>
                  </div>

                  <div className="hs-template-row">
                    <span className="hs-sub-label">Hours preset:</span>
                    {hourPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`hs-template-chip ${formData.businessHours === preset ? "is-active" : ""}`}
                        onClick={() => setFormData((prev) => ({ ...prev, businessHours: preset }))}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="hs-actions">
                    <button type="button" className="mac-btn mac-btn-secondary" onClick={() => setStep(1)}>
                      ← Back
                    </button>
                    <button type="button" className="mac-btn mac-btn-primary" onClick={() => goNext(3)}>
                      Next: Offerings &amp; Launch →
                    </button>
                  </div>
                </div>
              ) : null}

              {/* STEP 3 */}
              {step === 3 ? (
                <div className="hs-step-panel">
                  <div className="hs-step-header">
                    <div>
                      <h3>Products / Services &amp; Launch</h3>
                      <p>Add your offerings with INR pricing — edit or add more anytime later.</p>
                    </div>
                    <div className="hs-stats-pill">
                      {offeringStats.count} item(s) • Avg ₹{offeringStats.avg}
                    </div>
                  </div>

                  <div className="hs-offerings-list">
                    {formData.offerings.map((item, index) => (
                      <div key={index} className="hs-offering-card">
                        <div className="hs-offering-top">
                          <span className="hs-offering-index">Offering #{index + 1}</span>
                          <div className="hs-offering-controls">
                            <button
                              type="button"
                              className="hs-mini-btn"
                              onClick={() => duplicateOffering(index)}
                              title="Duplicate offering"
                            >
                              Duplicate
                            </button>
                            {formData.offerings.length > 1 ? (
                              <button
                                type="button"
                                className="hs-mini-btn is-danger"
                                onClick={() => removeOffering(index)}
                                title="Remove offering"
                              >
                                Remove
                              </button>
                            ) : null}
                          </div>
                        </div>

                        <div className="hs-grid-3">
                          <div className="hs-field">
                            <label className="hs-label">Title *</label>
                            <input
                              type="text"
                              placeholder="Service or product title"
                              value={item.title}
                              onChange={(e) => handleOfferingChange(index, "title", e.target.value)}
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
                              value={item.price}
                              onChange={(e) => handleOfferingChange(index, "price", e.target.value)}
                              className="hs-input"
                              required
                            />
                          </div>
                          <div className="hs-field">
                            <label className="hs-label">Tag / Tier</label>
                            <input
                              type="text"
                              placeholder="VIP, Standard, Drink..."
                              value={item.category}
                              onChange={(e) => handleOfferingChange(index, "category", e.target.value)}
                              className="hs-input"
                            />
                          </div>
                        </div>

                        <div className="hs-field hs-mt-sm">
                          <input
                            type="text"
                            placeholder="Short description (optional)"
                            value={item.description || ""}
                            onChange={(e) => handleOfferingChange(index, "description", e.target.value)}
                            className="hs-input"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button type="button" className="mac-btn mac-btn-outline hs-add-btn" onClick={addOffering}>
                    + Add Another Service / Product
                  </button>

                  <div className="hs-actions">
                    <button type="button" className="mac-btn mac-btn-secondary" onClick={() => setStep(2)}>
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="mac-btn mac-btn-success"
                      disabled={loading || !loggedIn}
                    >
                      {loading ? "Launching Shop..." : "🚀 Launch My Shop & Brand"}
                    </button>
                  </div>
                </div>
              ) : null}
            </form>
          </MacWindow>

          {/* RIGHT: Sticky Live Storefront Preview */}
          <aside className="hs-preview-col">
            <MacWindow
              title="Live Storefront Preview"
              badge={formData.retroBadge || "LIVE PREVIEW"}
              className="hs-preview-window"
            >
              <div className="hs-preview-top">
                <div className="hs-preview-avatar">
                  {(formData.brandName.trim()[0] || "S").toUpperCase()}
                </div>
                <div className="hs-preview-heading">
                  <h3>{formData.brandName.trim() || "Your Brand Name"}</h3>
                  <p>{formData.tagline.trim() || "Your catchy tagline appears here"}</p>
                </div>
                <span className="mac-status-online">● Live</span>
              </div>

              <div className="hs-preview-tags">
                <span className="hs-pill-dark">{formData.category}</span>
                {offeringStats.min >= 0 && offeringStats.count > 0 ? (
                  <span className="hs-pill-soft">From ₹{offeringStats.min}</span>
                ) : null}
              </div>

              <p className="hs-preview-desc">
                {formData.description.trim() || "Add a short description so customers know what you offer."}
              </p>

              <div className="hs-preview-offerings">
                <div className="hs-preview-section-title">Featured Offerings</div>
                {formData.offerings.slice(0, 4).map((item, idx) => (
                  <div key={idx} className="hs-preview-offering-row">
                    <div>
                      <strong>{item.title.trim() || `Offering #${idx + 1}`}</strong>
                      {item.category ? <small>{item.category}</small> : null}
                    </div>
                    <span className="hs-preview-price">₹{Number(item.price) || 0}</span>
                  </div>
                ))}
              </div>

              <div className="hs-preview-meta">
                <span>📍 {formData.address || "Location pending"}</span>
                <span>🕒 {formData.businessHours || "Hours pending"}</span>
                {formData.contactEmail ? <span>📧 {formData.contactEmail}</span> : null}
                {formData.contactPhone ? <span>📞 {formData.contactPhone}</span> : null}
              </div>
            </MacWindow>

            {/* Setup Readiness Card */}
            <div className="hs-readiness-card">
              <div className="hs-readiness-head">
                <strong>Storefront Readiness</strong>
                <span>{readiness.percent}%</span>
              </div>
              <div className="hs-progress-track">
                <div className="hs-progress-fill" style={{ width: `${readiness.percent}%` }} />
              </div>
              <ul className="hs-checklist">
                {readiness.checks.map((check) => (
                  <li key={check.label} className={check.done ? "is-done" : ""}>
                    <span>{check.done ? "✓" : "○"}</span>
                    <span>{check.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

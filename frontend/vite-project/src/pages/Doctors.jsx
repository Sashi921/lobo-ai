import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { MdStar, MdLocationOn, MdChat, MdClose } from "react-icons/md";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import AppShell from "../components/AppShell.jsx";
import { getAllShops } from "../service/shopService.js";

/* ─────────────────────────────────────────────
   STATIC DATA
───────────────────────────────────────────── */
const categories = [
  { id: "cafes", label: "Cafes & Eats" },
  { id: "salons", label: "Salons" },
  { id: "workshops", label: "Workshops" },
  { id: "tours", label: "Tours" },
  { id: "garage", label: "Garages" },
  { id: "restaurants", label: "Restaurants" }
];

const availabilityOptions = [
  { id: "any", label: "Any time" },
  { id: "today", label: "Today" },
  { id: "week", label: "This week" }
];

const sortOptions = [
  { id: "rating", label: "Top Rated" },
  { id: "price", label: "Lowest Price" },
  { id: "distance", label: "Nearest" },
  { id: "availability", label: "Availability" }
];

const priceBounds = { min: 200, max: 2500 };
const userLocation = [22.5726, 88.3639]; // Kolkata

const services = [
  {
    id: "cafe-1", name: "Brew House Cafe", category: "cafes",
    area: "Salt Lake, Kolkata", distance: "0.9 km",
    rating: 4.8, reviews: 1200, price: 450,
    availability: "Today 3:30 PM", availabilityTag: "today",
    vibe: "Quiet & Cozy", trendingTag: "🔥 Trending #1", verified: true,
    description: "Artisanal espresso bar serving single-origin roasts, sourdough toasts, and quiet workspaces with high-speed WiFi. Perfect for remote workers and coffee enthusiasts.",
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5795, lng: 88.4182
  },
  {
    id: "workshop-1", name: "Clay & Craft Studio", category: "workshops",
    area: "Ballygunge, Kolkata", distance: "1.6 km",
    rating: 4.9, reviews: 860, price: 1200,
    availability: "Tomorrow 11:00 AM", availabilityTag: "week",
    vibe: "Creative & Hands-on", trendingTag: "⚡ Most Popular", verified: true,
    description: "Beginner-friendly pottery and ceramic sculpting studio. Materials and firing included in every weekend session. Groups and solo welcome.",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5295, lng: 88.3638
  },
  {
    id: "tour-1", name: "Old Town Heritage Food Walk", category: "tours",
    area: "Park Street, Kolkata", distance: "2.3 km",
    rating: 4.7, reviews: 540, price: 900,
    availability: "This evening 5:00 PM", availabilityTag: "today",
    vibe: "Vibrant & Historic", verified: false,
    description: "Guided 3-hour culinary stroll through iconic colonial bakeries, street food stops, and historic teahouses of old Kolkata.",
    image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5561, lng: 88.3647
  },
  {
    id: "salon-1", name: "Style Loft Luxury Salon", category: "salons",
    area: "New Town, Kolkata", distance: "3.1 km",
    rating: 4.8, reviews: 2000, price: 1400,
    availability: "Today 6:30 PM", availabilityTag: "today",
    vibe: "Fresh & Organic", trendingTag: "🔥 Hot Venue", verified: true,
    description: "Premium eco-friendly hair styling, organic facial treatments, and spa nail care by certified stylists using clean beauty products.",
    image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5958, lng: 88.4633
  },
  {
    id: "garage-1", name: "DriveFix Express Garage", category: "garage",
    area: "Howrah, Kolkata", distance: "4.4 km",
    rating: 4.6, reviews: 420, price: 700,
    availability: "Next slot 2:15 PM", availabilityTag: "today",
    vibe: "Reliable & Fast", verified: true,
    description: "Computerized wheel balancing, oil flushing, and 50-point diagnostic check with genuine OEM spare parts and certified mechanics.",
    image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5889, lng: 88.3166
  },
  {
    id: "restaurant-1", name: "Riverside Fine Dining", category: "restaurants",
    area: "Princep Ghat, Kolkata", distance: "2.8 km",
    rating: 4.9, reviews: 980, price: 1600,
    availability: "Tonight 8:00 PM", availabilityTag: "today",
    vibe: "Romantic & Riverfront", trendingTag: "⭐ Top Pick", verified: true,
    description: "Waterfront alfresco dining overlooking the Ganges. Bengali fusion seafood and artisanal mocktails with live music on weekends.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5407, lng: 88.3148
  },
  {
    id: "cafe-2", name: "Bokeh Artisan Coffee Corner", category: "cafes",
    area: "Alipore, Kolkata", distance: "2.1 km",
    rating: 4.5, reviews: 640, price: 350,
    availability: "Tomorrow 9:30 AM", availabilityTag: "week",
    vibe: "Cozy & Plant-filled", verified: false,
    description: "Charming neighborhood cafe with garden seating, cold brews, matcha lattes, and a full menu of vegan desserts and light bites.",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
    lat: 22.535, lng: 88.328
  },
  {
    id: "workshop-2", name: "Sculpt & Sip Pottery Class", category: "workshops",
    area: "Elgin Road, Kolkata", distance: "1.4 km",
    rating: 4.7, reviews: 510, price: 980,
    availability: "This weekend 4:00 PM", availabilityTag: "week",
    vibe: "Fun & Relaxing", verified: true,
    description: "BYOB pottery wheel session. Create your own mug or vase guided by master sculptors. All materials, kiln firing, and aprons included.",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80",
    lat: 22.544, lng: 88.3605
  }
];

const defaultFilters = { categories: [], priceMin: priceBounds.min, priceMax: 2000, availability: "any", rating: 0 };

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const formatPrice = (v) => `INR ${v}`;
const parseDistance = (d) => Number(d.split(" ")[0] || 0);
const availabilityRank = (t) => (t === "today" ? 0 : t === "week" ? 1 : 2);

/* Quick-start prompts shown in the chat window */
const assistantPrompts = [
  "Find a quiet cafe for work",
  "Book a salon slot tonight",
  "Show garage options near me",
  "Plan a romantic dinner booking"
];

/* Initial greeting messages from LOBO */
const starterMessages = [
  { id: 1, role: "assistant", text: "Hey! I'm LOBO 🤖 — your local discovery AI. Tell me what you're after and I'll find the best spots!" },
  { id: 2, role: "assistant", text: "Try: 'quiet cafe near Park Street' or 'available salon slot tonight'." }
];

const inferCategory = (msg) => {
  const t = msg.toLowerCase();
  if (t.includes("cafe") || t.includes("coffee") || t.includes("brunch")) return "cafes";
  if (t.includes("salon") || t.includes("hair") || t.includes("spa")) return "salons";
  if (t.includes("workshop") || t.includes("pottery") || t.includes("class")) return "workshops";
  if (t.includes("tour") || t.includes("walk") || t.includes("explore")) return "tours";
  if (t.includes("garage") || t.includes("repair") || t.includes("service")) return "garage";
  if (t.includes("restaurant") || t.includes("dinner") || t.includes("lunch")) return "restaurants";
  return "all";
};

const findMatch = (msg, catId) => {
  const t = msg.toLowerCase();
  return services.find((s) => t.includes(s.name.toLowerCase().split(" ")[0]))
    || (catId && catId !== "all" ? services.find((s) => s.category === catId) : null)
    || null;
};

const buildReply = (msg, svc) => {
  if (svc) return `Found ${svc.name} in ${svc.area}! Rated ${svc.rating}★ from INR ${svc.price}. Next slot: ${svc.availability}.`;
  if (msg.includes("today")) return "Surfacing top spots available today — use the category bar to filter!";
  return "Tell me the service type and area and I'll highlight the best local options for you!";
};

/* Leaflet custom pin */
const createPin = (place, isSelected) => {
  const cat = categories.find((c) => c.id === place.category);
  return L.divIcon({
    className: "custom-leaflet-pin-wrapper",
    html: `<div class="custom-leaflet-pin ${isSelected ? "is-selected" : ""}">
             <span class="pin-icon">${cat?.icon ?? "📍"}</span>
             <span class="pin-price">₹${place.price}</span>
           </div>`,
    iconSize: [76, 32],
    iconAnchor: [38, 32]
  });
};

/* ═════════════════════════════════════════════════════
   MAIN COMPONENT
═════════════════════════════════════════════════════ */
export default function Doctors() {
  const navigate = useNavigate();
  const routeLocation = useLocation();

  /* Search inputs */
  const [search, setSearch] = useState({ what: "", where: "", when: "" });

  useEffect(() => {
    const params = new URLSearchParams(routeLocation.search);
    const q = params.get("q") || "";
    const where = params.get("where") || "";
    const when = params.get("when") || "";
    if (q || where || when) {
      setSearch({ what: q, where, when });
      const lowerWhen = when.toLowerCase();
      if (lowerWhen.includes("today")) {
        setDraft((c) => ({ ...c, availability: "today" }));
        setApplied((c) => ({ ...c, availability: "today" }));
      } else if (lowerWhen.includes("week") || lowerWhen.includes("tomorrow")) {
        setDraft((c) => ({ ...c, availability: "week" }));
        setApplied((c) => ({ ...c, availability: "week" }));
      }
    }
  }, [routeLocation.search]);

  /* Filter state: draft (in-window) vs applied (live) */
  const [draft, setDraft] = useState(defaultFilters);
  const [applied, setApplied] = useState(defaultFilters);

  /* Map selected pin */
  const [selectedId, setSelectedId] = useState(services[0]?.id || "");

  /* Sort & view mode */
  const [sortBy, setSortBy] = useState("rating");
  const [viewMode, setViewMode] = useState("split"); // split | map | list

  /* Overlay open states */
  const [filterOpen, setFilterOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  /* Quick-view modal */
  const [quickItem, setQuickItem] = useState(null);

  /* Live hosted shops from backend */
  const [liveShops, setLiveShops] = useState([]);

  useEffect(() => {
    let active = true;
    getAllShops()
      .then((res) => {
        if (active && res?.success && Array.isArray(res.shops)) {
          setLiveShops(res.shops);
        }
      })
      .catch(() => {
        // Keep static explore catalog working even if shops request fails
      });
    return () => {
      active = false;
    };
  }, []);

  /* AI Chat */
  const [messages, setMessages] = useState(starterMessages);
  const [chatInput, setChatInput] = useState("");
  const [chatStatus, setChatStatus] = useState("Online");
  const [chatBusy, setChatBusy] = useState(false);
  const chatEndRef = useRef(null);

  /* Theme tracking for map tiles */
  const [themeV, bumpTheme] = useState(0);
  const getTheme = () => document.documentElement.dataset.theme || "light";

  useEffect(() => {
    const obs = new MutationObserver(() => Promise.resolve().then(() => bumpTheme((v) => v + 1)));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  /* Auto-scroll chat */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, chatBusy]);

  /* ── Trending Banner Slider ── */
  const trendingServices = useMemo(() => services.filter(s => s.rating >= 4.8), []);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % trendingServices.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [trendingServices.length]);

  /* ── Filtered & sorted services ── */
  const filtered = useMemo(() => {
    const what = search.what.trim().toLowerCase();
    const where = search.where.trim().toLowerCase();
    let list = services.filter((s) => {
      const catObj = categories.find((c) => c.id === s.category);
      const cat = applied.categories.length === 0 || applied.categories.includes(s.category);
      const price = s.price >= applied.priceMin && s.price <= applied.priceMax;
      const avail = applied.availability === "any" || s.availabilityTag === applied.availability;
      const rate = applied.rating === 0 || s.rating >= applied.rating;
      const matchesWhat = !what
        || s.name.toLowerCase().includes(what)
        || s.category.toLowerCase().includes(what)
        || (catObj?.label.toLowerCase().includes(what) ?? false)
        || s.vibe.toLowerCase().includes(what)
        || s.description.toLowerCase().includes(what)
        || s.area.toLowerCase().includes(what);
      const matchesWhere = !where || s.area.toLowerCase().includes(where);
      return cat && price && avail && rate && matchesWhat && matchesWhere;
    });
    return [...list].sort((a, b) => {
      if (sortBy === "price") return a.price - b.price;
      if (sortBy === "distance") return parseDistance(a.distance) - parseDistance(b.distance);
      if (sortBy === "availability") return availabilityRank(a.availabilityTag) - availabilityRank(b.availabilityTag);
      return b.rating - a.rating;
    });
  }, [search, applied, sortBy]);

  const activeService = filtered.find((s) => s.id === selectedId) || filtered[0] || null;

  const hasFilters = applied.categories.length > 0 || applied.priceMin !== defaultFilters.priceMin
    || applied.priceMax !== defaultFilters.priceMax || applied.availability !== "any" || applied.rating !== 0;

  const filterCount = (applied.categories.length > 0 ? 1 : 0)
    + (applied.availability !== "any" ? 1 : 0) + (applied.rating > 0 ? 1 : 0)
    + (applied.priceMin !== defaultFilters.priceMin || applied.priceMax !== defaultFilters.priceMax ? 1 : 0);

  const filterPills = [
    ...applied.categories.map((id) => { const c = categories.find((x) => x.id === id); return c ? c.label : id; }),
    ...(applied.availability !== "any" ? [availabilityOptions.find((o) => o.id === applied.availability)?.label] : []),
    ...(applied.rating > 0 ? [`★ ${applied.rating}+`] : []),
    ...(applied.priceMin !== defaultFilters.priceMin || applied.priceMax !== defaultFilters.priceMax
      ? [`${formatPrice(applied.priceMin)} – ${formatPrice(applied.priceMax)}`] : [])
  ].filter(Boolean);

  /* ── Handlers ── */
  const toggleCatDraft = (id) =>
    setDraft((c) => ({ ...c, categories: c.categories.includes(id) ? c.categories.filter((x) => x !== id) : [...c.categories, id] }));

  const quickCat = (id) => {
    const next = applied.categories.length === 1 && applied.categories[0] === id ? [] : [id];
    setDraft((c) => ({ ...c, categories: next }));
    setApplied((c) => ({ ...c, categories: next }));
  };

  const applyFilters = () => { setApplied(draft); setFilterOpen(false); };
  const clearFilters = () => { setDraft(defaultFilters); setApplied(defaultFilters); setSearch({ what: "", where: "", when: "" }); };

  const pushMsg = (role, text) =>
    setMessages((m) => [...m, { id: Date.now() + Math.random(), role, text }]);

  const sendChat = (raw) => {
    const t = raw.trim();
    if (!t || chatBusy) return;
    const cat = inferCategory(t);
    const svc = findMatch(t, cat);
    if (cat !== "all") { setDraft((c) => ({ ...c, categories: [cat] })); setApplied((c) => ({ ...c, categories: [cat] })); }
    if (svc) setSelectedId(svc.id);
    pushMsg("user", t);
    setChatInput("");
    setChatBusy(true);
    setChatStatus("Thinking…");
    setTimeout(() => { pushMsg("assistant", buildReply(t.toLowerCase(), svc)); setChatStatus("Online"); setChatBusy(false); }, 500);
  };

  const handleBook = (item) =>
    navigate("/book", { state: { serviceName: item.name, service: item.category, price: item.price, location: item.area } });

  /* ═══════════════════════════
     JSX
  ═══════════════════════════ */
  return (
    <AppShell>
      {/* ───────────────────────────────────────────────
          TRENDING BANNER
      ─────────────────────────────────────────────── */}
      <div className="dsc-trending-hero-banner" style={{ margin: '24px 24px 0', position: 'relative', height: '320px', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer' }} onClick={() => setQuickItem(trendingServices[currentSlide])}>
        {trendingServices.map((svc, idx) => (
          <div key={`trend-${svc.id}`} style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
            opacity: currentSlide === idx ? 1 : 0, transition: 'opacity 0.8s ease-in-out',
            background: `linear-gradient(to right, rgba(15,15,20,0.95) 0%, rgba(15,15,20,0.7) 40%, rgba(15,15,20,0) 100%), url(${svc.image}) center/cover no-repeat`
          }}>
            <div style={{ position: 'absolute', top: '50%', left: '40px', transform: 'translateY(-50%)', maxWidth: '500px', color: '#fff' }}>
              <span style={{ display: 'inline-block', background: '#111110ff', color: '#fff', padding: '4px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '1px' }}>🔥 Trending Now</span>
              <h2 style={{ fontSize: '2.8rem', fontWeight: 800, margin: '0 0 16px', lineHeight: 1.1, textShadow: '0 4px 20px rgba(255, 255, 255, 0.95)' }}>{svc.name}</h2>
              <p style={{ fontSize: '1.05rem', opacity: 0.85, marginBottom: '24px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{svc.description}</p>
              <button className="dsc-btn-book mac-hover-zoom" style={{ padding: '14px 28px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1.05rem', cursor: 'pointer', boxShadow: '0 4px 16px rgba(239,68,68,0.4)' }} onClick={(e) => { e.stopPropagation(); setQuickItem(svc); }}>
                Book Now • ₹{svc.price}
              </button>
            </div>
          </div>
        ))}
        {/* Indicators */}
        <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 10 }}>
          {trendingServices.map((_, idx) => (
            <button key={`dot-${idx}`} onClick={(e) => { e.stopPropagation(); setCurrentSlide(idx); }} style={{ width: currentSlide === idx ? '24px' : '8px', height: '8px', borderRadius: '999px', background: currentSlide === idx ? '#fff' : 'rgba(255,255,255,0.4)', border: 'none', cursor: 'pointer', padding: 0, transition: 'all 0.3s ease' }} />
          ))}
        </div>
      </div>

      {/* ───────────────────────────────────────────────
          MAIN LAYOUT — Sidebar + Content
      ─────────────────────────────────────────────── */}
      <section className="dsc-layout" style={{ margin: '0 8px' }}>

        {/* LEFT — Sidebar Filters */}
        <aside className="dsc-sidebar">
          {/* Search Inputs */}
          <div className="dsc-sidebar-section">
            <h4 className="dsc-sidebar-title">Search</h4>
            <div className="dsc-filter-options">
              <input value={search.what} onChange={(e) => setSearch((c) => ({ ...c, what: e.target.value }))}
                placeholder="Cafe, salon, workshop…" className="dsc-input" style={{ width: '100%', marginBottom: '8px' }} />
              <input value={search.where} onChange={(e) => setSearch((c) => ({ ...c, where: e.target.value }))}
                placeholder="Location…" className="dsc-input" style={{ width: '100%' }} />
            </div>
          </div>

          {/* Categories */}
          <div className="dsc-sidebar-section">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 className="dsc-sidebar-title" style={{ margin: 0 }}>Categories</h4>
              <button className="dsc-clear-pill" onClick={() => { setDraft(c => ({ ...c, categories: [] })); setApplied(c => ({ ...c, categories: [] })); }} style={{ padding: '2px 8px', fontSize: '0.65rem' }}>Clear</button>
            </div>
            <div className="dsc-filter-options">
              {categories.map((cat) => {
                const isActive = applied.categories.includes(cat.id);
                return (
                  <label key={cat.id} className="dsc-filter-item">
                    <input type="checkbox" checked={isActive}
                      onChange={() => {
                        const newCats = isActive ? applied.categories.filter(id => id !== cat.id) : [...applied.categories, cat.id];
                        setDraft(c => ({ ...c, categories: newCats })); setApplied(c => ({ ...c, categories: newCats }));
                      }}
                    />
                    {cat.label}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Price Range */}
          <div className="dsc-sidebar-section">
            <h4 className="dsc-sidebar-title">Price Range</h4>
            <div className="dsc-range-labels" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span>{formatPrice(applied.priceMin)}</span>
              <span>{formatPrice(applied.priceMax)}</span>
            </div>
            <div className="dsc-range-inputs" style={{ display: 'flex', gap: '8px' }}>
              <input type="range" min={priceBounds.min} max={priceBounds.max} value={applied.priceMin} style={{ width: '100%' }}
                onChange={(e) => { const v = Math.min(Number(e.target.value), applied.priceMax - 50); setDraft(c => ({ ...c, priceMin: v })); setApplied(c => ({ ...c, priceMin: v })); }} />
              <input type="range" min={priceBounds.min} max={priceBounds.max} value={applied.priceMax} style={{ width: '100%' }}
                onChange={(e) => { const v = Math.max(Number(e.target.value), applied.priceMin + 50); setDraft(c => ({ ...c, priceMax: v })); setApplied(c => ({ ...c, priceMax: v })); }} />
            </div>
          </div>

          {/* Availability */}
          <div className="dsc-sidebar-section">
            <h4 className="dsc-sidebar-title">Availability</h4>
            <div className="dsc-filter-options">
              {availabilityOptions.map((opt) => (
                <label key={opt.id} className="dsc-filter-item">
                  <input type="radio" name="avail-sidebar" value={opt.id}
                    checked={applied.availability === opt.id}
                    onChange={() => { setDraft(c => ({ ...c, availability: opt.id })); setApplied(c => ({ ...c, availability: opt.id })); }} />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* RIGHT — Main Content Panel */}
        <main className="dsc-main-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>Services in {search.where || 'Your Area'}</h2>
            <div className="dsc-sort-wrap" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label className="dsc-field-label" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SORT BY</label>
              <select className="dsc-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ padding: '6px 12px', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', outline: 'none' }}>
                {sortOptions.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="dsc-filter-pills">
            <button className={`dsc-filter-pill ${applied.categories.length === 0 ? 'active' : ''}`} onClick={() => { setDraft(c => ({ ...c, categories: [] })); setApplied(c => ({ ...c, categories: [] })); }}>All Categories</button>
            {categories.slice(0, 5).map(cat => (
              <button key={cat.id} className={`dsc-filter-pill ${applied.categories.includes(cat.id) ? 'active' : ''}`}
                onClick={() => {
                  const newCats = applied.categories.includes(cat.id) ? applied.categories.filter(id => id !== cat.id) : [...applied.categories, cat.id];
                  setDraft(c => ({ ...c, categories: newCats })); setApplied(c => ({ ...c, categories: newCats }));
                }}
              >{cat.label}</button>
            ))}
          </div>

          {/* Active filter pills */}
          {filterPills.length > 0 && (
            <div className="dsc-filter-pills">
              {filterPills.map((pill) => <span key={pill} className="dsc-filter-pill">{pill}</span>)}
              <button type="button" className="dsc-clear-pill mac-hover-zoom" onClick={clearFilters}>✕ Clear</button>
            </div>
          )}

          {/* Cards */}
          <div className="dsc-cards-scroll">
            {filtered.length === 0 ? (
              <div className="dsc-empty-state">
                <p className="dsc-empty-title">No matches found</p>
                <p className="muted">Try expanding your price range or clearing category filters.</p>
                <button type="button" className="btn-primary mac-hover-zoom" onClick={clearFilters}>Reset Filters</button>
              </div>
            ) : (
              <div className="dsc-cards-grid">
                {filtered.map((svc) => {
                  const catObj = categories.find((c) => c.id === svc.category);
                  return (
                    <article
                      key={svc.id}
                      className={`dsc-service-card ${selectedId === svc.id ? "is-selected" : ""}`}
                      onMouseEnter={() => setSelectedId(svc.id)}
                      onFocus={() => setSelectedId(svc.id)}
                      onClick={() => setSelectedId(svc.id)}
                      tabIndex={0}
                    >
                      <img
                        src={svc.image}
                        alt={svc.name}
                        loading="lazy"
                        className="dsc-card-bg"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=80";
                        }}
                      />

                      <div className="dsc-card-default-overlay">
                        <h3 className="dsc-card-default-title">{svc.name}</h3>
                      </div>

                      <div className="dsc-card-hover-overlay">
                        <span className="dsc-meta-chip">{catObj?.label || "Place"}</span>
                        <h3 className="dsc-card-hover-title">{svc.name}</h3>
                        <div className="dsc-card-rating">
                          <MdStar size={16} /> {svc.rating} <span style={{ opacity: 0.8, fontWeight: 400, color: '#fff' }}>({svc.reviews})</span>
                        </div>
                        <p className="dsc-card-area">
                          <MdLocationOn size={16} /> {svc.area.split(',')[0]} — {svc.distance}
                        </p>
                        <div className="dsc-card-price">From INR {svc.price}</div>

                        <div className="dsc-card-action-row">
                          <button
                            type="button"
                            className="dsc-btn-book"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBook(svc);
                            }}
                          >
                            Book Now
                          </button>
                          <button
                            type="button"
                            className="dsc-btn-view"
                            onClick={(e) => {
                              e.stopPropagation();
                              setQuickItem(svc);
                            }}
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Merchant Shops from MongoDB */}
          {liveShops.length > 0 ? (
            <section style={{ marginTop: 32 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
                    Hosted on LOBO — Live Shops ({liveShops.length})
                  </h3>
                  <p className="muted" style={{ fontSize: "0.82rem", margin: "2px 0 0" }}>
                    Real businesses launched by merchants — orders go straight to their studio dashboard.
                  </p>
                </div>
                <Link to="/shops" className="mac-chip active" style={{ textDecoration: "none" }}>
                  View Full Directory →
                </Link>
              </div>

              <div className="md-offerings-grid">
                {liveShops.map((shop) => {
                  const first = shop.offerings?.[0];
                  return (
                    <article key={shop._id} className="md-offering-card">
                      <div className="md-offering-card-top">
                        <div>
                          <h5 style={{ marginBottom: 2 }}>{shop.brandName}</h5>
                          <small className="muted">{shop.category} • {shop.address || "Online"}</small>
                        </div>
                        <span className="md-price-tag">
                          {first ? `From ₹${Number(first.price) || 0}` : "Live"}
                        </span>
                      </div>
                      <p className="md-offering-desc">{shop.tagline || shop.description}</p>
                      <div className="md-offering-card-foot">
                        <span className="mac-status-online">● Live</span>
                        <button
                          type="button"
                          className="mac-btn mac-btn-primary"
                          style={{ padding: "7px 14px", fontSize: "0.78rem" }}
                          onClick={() =>
                            navigate("/book", {
                              state: {
                                shopId: shop._id,
                                serviceName: first ? `${shop.brandName} — ${first.title}` : shop.brandName,
                                service: shop.category || "Service booking",
                                price: Number(first?.price) || 0,
                                location: shop.address || "Online Store",
                                specialization: first?.description || shop.tagline || ""
                              }
                            })
                          }
                        >
                          Book Now
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : null}
        </main>
      </section>

      {/* ───────────────────────────────────────────────
          FLOATING CHAT OVERLAY & FAB
      ─────────────────────────────────────────────── */}
      <div className={`dsc-chat-overlay ${chatOpen ? 'open' : ''}`}>
        <div className="dsc-chat-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#1a1a1a' }}>
          <div className="dsc-panel-header" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MdChat size={20} style={{ color: 'var(--text-secondary)' }} />
              <p className="dsc-panel-title">LOBO AI</p>
              <span className="dsc-count-badge" style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' }}>{chatStatus}</span>
            </div>
            <button className="dsc-clear-pill" onClick={() => setChatOpen(false)} style={{ border: 'none', color: '#9ca3af', padding: '4px' }}>
              <MdClose size={20} />
            </button>
          </div>

          <div className="dsc-chat-thread" style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
            {messages.map((msg) => (
              <div key={msg.id} className={`dsc-chat-msg ${msg.role === "user" ? "dsc-msg-user" : "dsc-msg-bot"}`}>
                <p>{msg.text}</p>
              </div>
            ))}
            {chatBusy && (
              <div className="dsc-chat-msg dsc-msg-bot dsc-typing-indicator">
                <span /><span /><span />
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="dsc-chat-prompts" style={{ padding: '0 20px 12px' }}>
            {assistantPrompts.map((p) => (
              <button key={p} type="button" className="dsc-prompt-chip mac-hover-zoom" onClick={() => sendChat(p)}>
                <MdChat size={14} style={{ marginRight: '6px' }} /> {p}
              </button>
            ))}
          </div>

          <form className="dsc-chat-composer" onSubmit={(e) => { e.preventDefault(); sendChat(chatInput); }} style={{ padding: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
            <textarea rows={2} placeholder="Try: find a quiet cafe near Park Street…"
              value={chatInput} onChange={(e) => setChatInput(e.target.value)}
              className="dsc-chat-input"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(chatInput); } }}
            />
            <div className="dsc-chat-form-actions">
              <button type="button" className="dsc-chat-clear-btn mac-hover-zoom"
                onClick={() => { setMessages(starterMessages); setChatInput(""); setChatStatus("Online"); }}
                disabled={chatBusy}
              >Clear</button>
              <button type="submit" className="dsc-chat-send-btn mac-hover-zoom" disabled={chatBusy || !chatInput.trim()}>
                Send →
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Floating Action Button (FAB) */}
      <button className="dsc-chat-fab" onClick={() => setChatOpen(!chatOpen)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>

      {/* ═══════════════════════════════════════════════════════
          FILTER WINDOW — macOS overlay
         ═══════════════════════════════════════════════════════ */}
      {filterOpen && (
        <div className="dsc-drawer-backdrop" onClick={() => setFilterOpen(false)}>
          <div className="dsc-filter-window mac-window-flat" onClick={(e) => e.stopPropagation()}>
            {/* macOS title bar */}
            <div className="dsc-filter-titlebar">
              <div className="mac-dots">
                <span className="mac-dot mac-dot-red" style={{ cursor: "pointer" }} title="Close" onClick={() => setFilterOpen(false)} />
                <span className="mac-dot mac-dot-yellow" />
                <span className="mac-dot mac-dot-green" />
              </div>
              <span className="dsc-filter-win-title">🎛 Refine Results — Filter.app</span>
              <span className="mac-retro-badge">FILTERS v1.0</span>
            </div>

            <div className="dsc-filter-body">
              {/* Categories */}
              <div className="dsc-filter-section">
                <h3 className="dsc-filter-section-title">Categories</h3>
                <div className="dsc-filter-chips">
                  {categories.map((cat) => (
                    <button key={cat.id} type="button"
                      className={`dsc-chip mac-hover-zoom ${draft.categories.includes(cat.id) ? "is-active" : ""}`}
                      onClick={() => toggleCatDraft(cat.id)}
                    >{cat.label}</button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="dsc-filter-section">
                <h3 className="dsc-filter-section-title">Price Range</h3>
                <div className="dsc-range-labels">
                  <span>{formatPrice(draft.priceMin)}</span>
                  <span>{formatPrice(draft.priceMax)}</span>
                </div>
                <div className="dsc-range-inputs">
                  <input type="range" min={priceBounds.min} max={priceBounds.max} value={draft.priceMin}
                    onChange={(e) => setDraft((c) => ({ ...c, priceMin: Math.min(Number(e.target.value), c.priceMax - 50) }))} />
                  <input type="range" min={priceBounds.min} max={priceBounds.max} value={draft.priceMax}
                    onChange={(e) => setDraft((c) => ({ ...c, priceMax: Math.max(Number(e.target.value), c.priceMin + 50) }))} />
                </div>
              </div>

              {/* Availability */}
              <div className="dsc-filter-section">
                <h3 className="dsc-filter-section-title">Availability</h3>
                <div className="dsc-filter-radio">
                  {availabilityOptions.map((opt) => (
                    <label key={opt.id} className="dsc-radio-label">
                      <input type="radio" name="avail" value={opt.id}
                        checked={draft.availability === opt.id}
                        onChange={() => setDraft((c) => ({ ...c, availability: opt.id }))} />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div className="dsc-filter-section">
                <h3 className="dsc-filter-section-title">Minimum Rating</h3>
                <div className="dsc-rating-pills">
                  {[0, 4.0, 4.5, 4.8].map((val) => (
                    <button key={val} type="button"
                      className={`dsc-rating-pill mac-hover-zoom ${draft.rating === val ? "is-active" : ""}`}
                      onClick={() => setDraft((c) => ({ ...c, rating: val }))}
                    >{val === 0 ? "Any" : `★ ${val}+`}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="dsc-filter-footer">
              <button type="button" className="dsc-filter-reset-btn mac-hover-zoom" onClick={clearFilters}>Reset All</button>
              <button type="button" className="dsc-filter-apply-btn mac-hover-zoom" onClick={applyFilters}>Apply & Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════
          QUICK VIEW — macOS modal
         ═══════════════════════════════════════════════════════ */}
      {quickItem && (
        <div className="dsc-drawer-backdrop" onClick={() => setQuickItem(null)}>
          <div className="dsc-quickview-modal mac-window-flat" onClick={(e) => e.stopPropagation()}>
            <div className="dsc-filter-titlebar">
              <div className="mac-dots">
                <span className="mac-dot mac-dot-red" style={{ cursor: "pointer" }} onClick={() => setQuickItem(null)} />
                <span className="mac-dot mac-dot-yellow" />
                <span className="mac-dot mac-dot-green" />
              </div>
              <span className="dsc-filter-win-title">{quickItem.name}</span>
              <span className="mac-retro-badge">{categories.find((c) => c.id === quickItem.category)?.label}</span>
            </div>
            <div className="dsc-qv-grid">
              <div className="dsc-qv-media">
                <img src={quickItem.image} alt={quickItem.name} />
                <span className="dsc-card-cat-badge">{categories.find((c) => c.id === quickItem.category)?.label}</span>
              </div>
              <div className="dsc-qv-content">
                <p className="dsc-qv-vibe">{quickItem.vibe} Vibe</p>
                <h2 className="dsc-qv-name">{quickItem.name}</h2>
                <div className="dsc-qv-meta">
                  <span>★ {quickItem.rating} ({quickItem.reviews} reviews)</span>
                  <span>📍 {quickItem.area} ({quickItem.distance})</span>
                </div>
                <p className="dsc-qv-desc">{quickItem.description}</p>
                <div className="dsc-qv-highlights">
                  <div className="dsc-qv-highlight">
                    <span className="dsc-qv-label">Availability</span>
                    <span className="dsc-qv-val">🕒 {quickItem.availability}</span>
                  </div>
                  <div className="dsc-qv-highlight">
                    <span className="dsc-qv-label">Starting Price</span>
                    <span className="dsc-qv-val dsc-qv-price">{formatPrice(quickItem.price)}</span>
                  </div>
                </div>
                <div className="dsc-qv-actions">
                  <button type="button" className="btn-primary mac-hover-zoom" onClick={() => { setQuickItem(null); handleBook(quickItem); }}>
                    Confirm &amp; Book Slot
                  </button>
                  <button type="button" className="btn-dark mac-hover-zoom" onClick={() => setQuickItem(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
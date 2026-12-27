import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteHeader from "../components/SiteHeader.jsx";
import MacWindow from "../components/MacWindow.jsx";
import ScrollExpand from "../components/ScrollExpand.jsx"; // React Bits scroll-driven reveal
import ScrollStack, { ScrollStackItem } from "../components/ScrollStack.jsx"; // React Bits scroll stack
import DriftWall from "../components/DriftWall.jsx";    // React Bits 3-D drifting tile wall


const CountUp = ({ value }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const match = value.match(/([0-9.,]+)(.*)/);
    if (!match) return;

    const endStr = match[1].replace(/,/g, '');
    const isFloat = endStr.includes('.');
    const end = parseFloat(endStr);
    const suffix = match[2] || '';

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        let startTime;
        const duration = 2000;

        const tick = (now) => {
          if (!startTime) startTime = now;
          const progress = Math.min((now - startTime) / duration, 1);
          const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          const current = easeProgress * end;

          if (isFloat) {
            setCount(current.toFixed(1) + suffix);
          } else {
            setCount(Math.floor(current).toLocaleString() + suffix);
          }

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            setCount(value);
          }
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      }
    }, { threshold: 0.1 });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{count === 0 ? "0" : count}</span>;
};

/* ─────────────────────────────────────────────
   STATIC DATA
───────────────────────────────────────────── */

/* Quick-pick category pills in the hero */
const quickCategories = [
  { label: "Cafes", query: "Cafe" },
  { label: "Salons", query: "Salon" },
  { label: "Garages", query: "Garage" },
  { label: "Tours", query: "Tour" },
  { label: "Restaurants", query: "Restaurant" }
];

/* Each category gets its own ScrollExpand reveal panel */
const categoryCards = [
  {
    name: "Cafes", count: "350+ places", icon: "",
    color: "#8b5e3c", tag: "Popular",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1800&q=85",
    desc: "Artisanal coffee, cosy corners & remote-work friendly spots near you."
  },
  {
    name: "Salons", count: "280+ places", icon: "",
    color: "#7c3d8e", tag: "Trending",
    image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1800&q=85",
    desc: "Premium hair styling, organic treatments & certified beauty experts."
  },
  {
    name: "Restaurants", count: "420+ places", icon: "",
    color: "#c0392b", tag: "Top Rated",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=85",
    desc: "Fine dining, street eats & waterfront tables curated for every occasion."
  },
  {
    name: "Workshops", count: "85+ classes", icon: "",
    color: "#2c6e49", tag: "Hands-on",
    image: "https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=1800&q=85",
    desc: "Pottery, coding bootcamps, painting sessions & skill-building experiences."
  },
  {
    name: "Tours", count: "95+ experiences", icon: "",
    color: "#2980b9", tag: "Weekend",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=85",
    desc: "Heritage walks, food trails & city adventures guided by local experts."
  },
  {
    name: "Fitness", count: "190+ studios", icon: "",
    color: "#e67e22", tag: "Active",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1800&q=85",
    desc: "Yoga, CrossFit, spinning & personal training — book your next session."
  },
  {
    name: "Garages", count: "120+ places", icon: "",
    color: "#566573", tag: "Reliable",
    image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1800&q=85",
    desc: "Certified mechanics, oil changes & 50-point diagnostic checks."
  },
  {
    name: "Wellness", count: "140+ services", icon: "",
    color: "#1abc9c", tag: "Relax",
    image: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1800&q=85",
    desc: "Spas, massage therapy & holistic treatments for mind and body."
  }
];

/* DriftWall image tiles — merchant section */
const merchantTiles = [
  { image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80", title: "Digital Shop" },
  { image: "https://images.unsplash.com/photo-1556742111-a301076d9d18?auto=format&fit=crop&w=600&q=80", title: "Payment" },
  { image: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=600&q=80", title: "Storefront" },
  { image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80", title: "Boutique" },
  { image: "https://images.unsplash.com/photo-1515706886582-54c73c5eaf41?auto=format&fit=crop&w=600&q=80", title: "Brand" },
  { image: "https://images.unsplash.com/photo-1559526324-593bc073d938?auto=format&fit=crop&w=600&q=80", title: "Commerce" },
  { image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=600&q=80", title: "Workshop" },
  { image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80", title: "Barber" },
  { image: "https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?auto=format&fit=crop&w=600&q=80", title: "Spa" },
  { image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80", title: "Dining" },
  { image: "https://images.unsplash.com/photo-1543269664-76bc3997d9ea?auto=format&fit=crop&w=600&q=80", title: "Yoga" },
  { image: "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?auto=format&fit=crop&w=600&q=80", title: "Fashion" },
  { image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80", title: "Restaurant" },
  { image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80", title: "Art" },
  { image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80", title: "Gym" }
];

/* DriftWall image tiles — "Explore More" section */
const exploreTiles = [
  { image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=600&q=80", title: "Brew House" },
  { image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80", title: "Salon" },
  { image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80", title: "Riverside" },
  { image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=600&q=80", title: "Food Walk" },
  { image: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=600&q=80", title: "Garage" },
  { image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80", title: "Bokeh Cafe" },
  { image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80", title: "Art Studio" },
  { image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80", title: "Pottery" },
  { image: "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=600&q=80", title: "Heritage Tour" },
  { image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80", title: "Adventures" },
  { image: "https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=600&q=80", title: "Workshop" },
  { image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80", title: "Style Loft" },
  { image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80", title: "Coffee House" },
  { image: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=600&q=80", title: "Wellness" },
  { image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80", title: "Fitness" }
];

/* How-it-works steps */
const steps = [
  { title: "Search and discover", text: "Browse services by category, location, and availability. Filter by ratings, price, and distance." },
  { title: "Compare and choose", text: "Read reviews, check availability, and view detailed profiles. LOBO helps you decide." },
  { title: "Book instantly", text: "Secure your spot in seconds. Get instant confirmation and manage everything from your dashboard." }
];

/* Featured services */
const featuredServices = [
  { title: "Artisan Coffee House", category: "Cafe", rating: "4.9", reviews: "234", location: "Downtown", distance: "1.2 km", price: "200", availability: "Available today", image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=80" },
  { title: "The Style Loft", category: "Salon", rating: "4.8", reviews: "189", location: "Midtown", distance: "2.5 km", price: "500", availability: "Available today", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80" },
  { title: "Heritage Walking Tour", category: "Tour", rating: "5.0", reviews: "156", location: "Old Town", distance: "Starts here", price: "350", availability: "This weekend", image: "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=900&q=80" }
];

const trustStats = [
  { value: "5,000+", label: "Active services" },
  { value: "15K+", label: "Happy customers" },
  { value: "4.9", label: "Average rating" },
  { value: "50+", label: "Cities covered" }
];

const footerColumns = [
  { title: "Discover", links: ["Cafes", "Salons", "Workshops", "Tours"] },
  { title: "Company", links: ["About", "Careers", "Blog", "Press"] },
  { title: "Support", links: ["Help Center", "Contact", "Privacy", "Terms"] }
];
const socialLinks = ["Facebook", "Instagram", "X", "LinkedIn"];

/* ═════════════════════════════════════════
   LANDING PAGE
═════════════════════════════════════════ */
export default function Landing() {
  const navigate = useNavigate();
  const progressRef = useRef(null);
  const [heroSearch, setHeroSearch] = useState({ what: "", where: "", when: "" });

  const handleHeroSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.what.trim()) params.set("q", heroSearch.what.trim());
    if (heroSearch.where.trim()) params.set("where", heroSearch.where.trim());
    if (heroSearch.when.trim()) params.set("when", heroSearch.when.trim());
    const qs = params.toString();
    navigate(`/doctors${qs ? `?${qs}` : ""}`);
  };

  useEffect(() => {
    /* IntersectionObserver for .fade-in elements */
    const items = document.querySelectorAll(".fade-in");
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    items.forEach(el => observer.observe(el));

    /* Scroll progress bar */
    const onScroll = () => {
      const el = progressRef.current;
      if (!el) return;
      const tot = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      el.style.width = tot > 0 ? `${(document.documentElement.scrollTop / tot) * 100}%` : "0%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { observer.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);

  return (
    <div className="lobo-landing">
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" style={{ width: "0%" }} />
      <SiteHeader />


      {/* ────────────────────────────────────────
          HERO
      ──────────────────────────────────────── */}
      <section className="landing-hero" style={{ position: 'relative' }}>

        <div className="landing-container landing-hero-grid" style={{ position: 'relative', zIndex: 1 }}>
          <div className="landing-hero-content">
            <p className="landing-eyebrow">Local discovery, elevated</p>
            <h1>
              Discover local services <span className="landing-highlight">you will love</span>
            </h1>
            <p className="landing-tagline">
              Book trusted cafes, salons, workshops, and experiences near you — all in one place.
            </p>

            <form className="landing-search" onSubmit={handleHeroSearch}>
              <div className="landing-search-field">
                <span className="landing-search-label">What?</span>
                <input
                  className="landing-search-input"
                  placeholder="Cafe, salon..."
                  aria-label="Search service type"
                  value={heroSearch.what}
                  onChange={(e) => setHeroSearch((prev) => ({ ...prev, what: e.target.value }))}
                />
              </div>
              <div className="landing-search-field">
                <span className="landing-search-label">Where?</span>
                <input
                  className="landing-search-input"
                  placeholder="Your location"
                  aria-label="Search location"
                  value={heroSearch.where}
                  onChange={(e) => setHeroSearch((prev) => ({ ...prev, where: e.target.value }))}
                />
              </div>
              <div className="landing-search-field">
                <span className="landing-search-label">When?</span>
                <input
                  className="landing-search-input"
                  placeholder="Today, week"
                  aria-label="Search date"
                  value={heroSearch.when}
                  onChange={(e) => setHeroSearch((prev) => ({ ...prev, when: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn-primary landing-search-button mac-hover-zoom">Search</button>
            </form>

            <div className="landing-quick-categories">
              {quickCategories.map(c => (
                <Link
                  key={c.label}
                  to={`/doctors?q=${encodeURIComponent(c.query)}`}
                  className="landing-category-pill mac-hover-zoom"
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="landing-hero-visual">
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80"
              alt="Cosy cafe interior"
              className="landing-hero-image-main"
            />
            <img
              src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80"
              alt="Barista at work"
              className="landing-hero-image-small"
            />
            <div className="landing-hero-stat">
              <div className="landing-stat-number">5K+</div>
              <div className="landing-stat-label">Services listed</div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────
          CATEGORIES — every card has its own
          ScrollExpand reveal that triggers as it
          scrolls into the viewport.
      ──────────────────────────────────────── */}
      <section className="landing-categories" id="services">
        <div className="landing-section-header fade-in">
          <span className="landing-section-label">Browse</span>
          <h2 className="landing-section-title">Explore by category</h2>
          <p className="landing-section-desc">
            Scroll through and discover — each category opens up as you pass it.
          </p>
        </div>

        {/* One ScrollStackItem per category */}
        <ScrollStack
          className="landing-cat-stack"
          useWindowScroll={true}
          itemDistance={40}
          itemScale={0.02}
          itemStackDistance={35}
          baseScale={0.92}
        >
          {categoryCards.map((cat, idx) => (
            <ScrollStackItem key={cat.name} itemClassName="landing-cat-ss-item">
              <div
                className="landing-cat-ss-bg"
                style={{ backgroundImage: `url(${cat.image})` }}
              >
                <div className="landing-cat-ss-overlay"></div>
              </div>

              <div className="landing-cat-ss-content">
                <span className="landing-cat-se-tag" style={{ "--cat-color": cat.color }}>
                  {cat.tag}
                </span>
                <p className="landing-cat-se-eyebrow">[ CATEGORY {String(idx + 1).padStart(2, "0")} ]</p>
                <h3 className="landing-cat-se-title">{cat.icon} {cat.name}</h3>
                <p className="landing-cat-se-desc">{cat.desc}</p>
                <div className="landing-cat-se-meta">
                  <span className="landing-cat-se-count">{cat.count}</span>
                  <Link to="/doctors" className="landing-cat-se-btn mac-hover-zoom">
                    Browse {cat.name} →
                  </Link>
                </div>
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </section>

      {/* ────────────────────────────────────────
          HOW IT WORKS
      ──────────────────────────────────────── */}
      <section className="landing-steps" id="how">
        <div className="landing-section-header fade-in">
          <span className="landing-section-label">Simple</span>
          <h2 className="landing-section-title">Book in three easy steps</h2>
          <p className="landing-section-desc">Finding and booking local services has never been easier.</p>
        </div>
        <div className="landing-container landing-steps-grid" >
          {steps.map((step, i) => (
            <article key={step.title} className="landing-step fade-in">
              <div className="landing-step-number">{i + 1}</div>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ────────────────────────────────────────
          TRENDING SERVICES
      ──────────────────────────────────────── */}
      <section className="landing-featured" id="featured">
        <div className="landing-section-header fade-in">
          <span className="landing-section-label">Popular</span>
          <h2 className="landing-section-title">Trending near you</h2>
          <p className="landing-section-desc">Highly rated services loved by your community.</p>
        </div>
        <div className="landing-container landing-featured-grid">
          {featuredServices.map(svc => (
            <article key={svc.title} className="landing-featured-card fade-in">
              <div className="landing-featured-media">
                <img src={svc.image} alt={svc.title} />
                <span className="landing-featured-badge">{svc.category}</span>
              </div>
              <div className="landing-featured-body">
                <div className="landing-featured-rating"><span>★ {svc.rating} ({svc.reviews})</span></div>
                <h3>{svc.title}</h3>
                <p className="muted">{svc.location} — {svc.distance}</p>
                <div className="landing-featured-footer">
                  <div><span className="muted">From </span><strong>INR {svc.price}</strong></div>
                  <span className="landing-featured-availability">{svc.availability}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ────────────────────────────────────────
          TRUST STATS
      ──────────────────────────────────────── */}
      <section className="landing-trust" id="about">
        <div className="landing-container landing-trust-grid">
          {trustStats.map(stat => (
            <div key={stat.label} className="landing-trust-card fade-in">
              <div className="landing-trust-value">
                <CountUp value={stat.value} />
              </div>
              <div className="landing-trust-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ────────────────────────────────────────
          CTA with DriftWall background
      ──────────────────────────────────────── */}
      <section className="landing-cta-dw" id="explore-host" style={{ background: '#0a0510' }}>
        <div className="landing-dw-combined-wrap" style={{ height: '500px', overflow: 'hidden', position: 'relative' }}>
          {/* DriftWall — single background */}
          <DriftWall
            items={[...merchantTiles, ...exploreTiles]}
            columns={8}
            tileWidth={180}
            tileHeight={120}
            gap={14}
            radius={12}
            tilt={12}
            turn={-10}
            perspective={1100}
            depth={100}
            speed={36}
            direction="up"
            variance={0.5}
            parallax={0.55}
            lift={60}
            fade={0.65}
            dim={0.38}
            grayscale={false}
            overlayColor="#0a0510"
            style={{ position: "absolute", inset: 0 }}
          />

          <div className="landing-dw-explore-content" style={{ zIndex: 10, maxWidth: '800px', margin: '0 auto', textAlign: 'center', alignItems: 'center' }}>
            <span className="landing-dw-eyebrow">[ EXPLORE OR HOST ]</span>
            <h2 className="landing-dw-title" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>
              Ready to discover your next favorite spot or host your business?
            </h2>
            <p className="landing-dw-subtitle" style={{ maxWidth: '600px' }}>
              Join thousands who have simplified their local bookings and merchant management with LOBO.
            </p>
            <div className="landing-dw-actions" style={{ justifyContent: 'center', marginTop: '20px' }}>
              <Link to="/doctors" className="landing-dw-primary-btn mac-hover-zoom">
                Start Exploring
              </Link>
              <Link to="/host-shop" className="landing-dw-outline-btn mac-hover-zoom" style={{ borderColor: '#f39c12', color: '#f39c12' }}>
                Host Your Shop
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────
          FOOTER
      ──────────────────────────────────────── */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer-grid">
          <div className="landing-footer-brand">
            <span className="landing-footer-logo">LOBO.</span>
            <p>Your local marketplace for trusted services. Discover, compare, and book all in one place.</p>
            <div className="landing-footer-social">
              {socialLinks.map(l => <a key={l} href="#">{l}</a>)}
            </div>
          </div>
          {footerColumns.map(col => (
            <div key={col.title} className="landing-footer-column">
              <h4>{col.title}</h4>
              <ul>{col.links.map(l => <li key={l}><a href="#">{l}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="landing-footer-bottom">
          <p>2024 LOBO. All rights reserved.</p>
          <span>Built for local communities</span>
        </div>
      </footer>
    </div>
  );
}
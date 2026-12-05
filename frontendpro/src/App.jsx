import { useState } from "react";
import "./App.css";
import heroBrakesImg from "./assets/hero-brakes_optimized_450.jpg";
import LiveKitModal from "./components/LiveKitModal";

const VEHICLE_SYSTEMS = [
  {
    id: "brakes",
    icon: "tire_repair",
    title: "Brakes & Rotors",
    description: "Ceramic pads, coated rotors, calipers, and braided lines.",
    count: "14,200+ PARTS",
    query: "Brake Pads and Rotors",
  },
  {
    id: "engine",
    icon: "engineering",
    title: "Engine & Ignition",
    description: "Iridium spark plugs, ignition coils, timing belts, and gaskets.",
    count: "28,450+ PARTS",
    query: "Spark Plugs and Ignition Coils",
  },
  {
    id: "filters",
    icon: "oil_barrel",
    title: "Filters & Fluids",
    description: "Full synthetic oils, cabin air filters, and coolant kits.",
    count: "9,800+ PARTS",
    query: "Synthetic Oil and Filters",
  },
  {
    id: "suspension",
    icon: "build",
    title: "Suspension & Steering",
    description: "Control arms, strut assemblies, sway bar links, and tie rods.",
    count: "11,600+ PARTS",
    query: "Control Arms and Struts",
  },
];

const FEATURED_PARTS = [
  {
    sku: "SKU: AK-ACT1210",
    badge: "Next-Day Eligible",
    title: "Akebono ProACT Ceramic Brake Pads",
    description:
      "Low-dust front axle ceramic formulation engineered for quiet OEM stopping power.",
    price: "$68.40",
    query: "AK-ACT1210 Brake Pads",
  },
  {
    sku: "SKU: DEN-234-4260",
    badge: "Next-Day Eligible",
    title: "Denso Direct-Fit Oxygen Sensor",
    description:
      "Factory-calibrated zirconia sensor with pre-coated anti-seize threads and OE harness.",
    price: "$54.95",
    query: "DEN-234-4260 Oxygen Sensor",
  },
  {
    sku: "SKU: BOS-26A-19B",
    badge: "Next-Day Eligible",
    title: "Bosch ICON ClearMax Wiper Pair",
    description:
      "Asymmetric wind spoiler and dual-rubber compound built for extreme weather visibility.",
    price: "$44.90",
    query: "BOS-26A-19B Wiper Blades",
  },
];

const QUICK_SEARCHES = [
  { label: "2020 Tacoma Brakes", value: "2020 Toyota Tacoma Brake Pads" },
  { label: "04465-02220", value: "04465-02220" },
  { label: "NGK-6619", value: "NGK Iridium IX 6619" },
];

function App() {
  const [showSupport, setShowSupport] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const [searchMode, setSearchMode] = useState("keyword");
  const [searchQuery, setSearchQuery] = useState("");
  const [vehicleYear, setVehicleYear] = useState("2022");
  const [vehicleMake, setVehicleMake] = useState("Toyota");
  const [vehicleModel, setVehicleModel] = useState("Tacoma 3.5L V6");
  const [supportContext, setSupportContext] = useState("");

  const openAgentModal = (contextNote = "") => {
    setSupportContext(contextNote);
    setShowPopover(false);
    setShowSupport(true);
  };

  const handleKeywordSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    openAgentModal(searchQuery.trim());
  };

  const handleVehicleSubmit = (e) => {
    e.preventDefault();
    openAgentModal(`${vehicleYear} ${vehicleMake} ${vehicleModel}`);
  };

  const handleQuickFill = (value) => {
    setSearchQuery(value);
    setSearchMode("keyword");
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container-wide header-inner">
          <div className="header-left">
            <a href="#" className="brand-link">
              <span className="material-symbols-outlined brand-icon" aria-hidden="true">
                settings_suggest
              </span>
              <span className="brand-name">Anselm's</span>
            </a>

            <nav aria-label="Primary categories" className="primary-nav">
              <a href="#systems">Brakes</a>
              <a href="#systems">Engine & Ignition</a>
              <a href="#systems">Filters & Fluids</a>
              <a href="#popular">Popular Parts</a>
            </nav>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="garage-btn"
              onClick={() => setSearchMode("vehicle")}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                directions_car
              </span>
              <span>My Garage</span>
            </button>

            <button
              type="button"
              aria-label="Shopping cart, 2 items"
              className="cart-btn"
              onClick={() => openAgentModal("Cart & Order Assistance")}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                shopping_cart
              </span>
              <span className="cart-badge tabular-nums" aria-hidden="true">
                2
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <img
            src={heroBrakesImg}
            alt="Precision automotive brake rotors and tools on a dark workshop bench"
            className="hero-bg-image"
          />

          <div className="container-wide hero-content">
            <div className="hero-copy">
              <span className="shipping-badge" role="status">
                <span className="material-symbols-outlined" aria-hidden="true">
                  local_shipping
                </span>
                <span>Free Next Day Delivery on Eligible Orders</span>
              </span>

              <h1 className="hero-title">Get the Right Parts. Right Now</h1>

              <p className="hero-subtitle">
                Search over 480,000 OEM and aftermarket components by vehicle, VIN, or part
                number with verified fitment before you order.
              </p>
            </div>

            <div className="finder-wrapper">
              <div className="finder-card">
                <div className="finder-toolbar">
                  <div className="tab-group" role="tablist" aria-label="Search method">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={searchMode === "keyword"}
                      className={`tab-btn ${searchMode === "keyword" ? "is-active" : ""}`}
                      onClick={() => setSearchMode("keyword")}
                    >
                      Part # or Keyword
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={searchMode === "vehicle"}
                      className={`tab-btn ${searchMode === "vehicle" ? "is-active" : ""}`}
                      onClick={() => setSearchMode("vehicle")}
                    >
                      Select Vehicle
                    </button>
                  </div>

                  <span className="cutoff-note tabular-nums">
                    Order by 5:00 PM for next-day arrival
                  </span>
                </div>

                {searchMode === "keyword" ? (
                  <form className="keyword-form" onSubmit={handleKeywordSubmit}>
                    <label className="search-input-wrap">
                      <span className="sr-only">Enter vehicle or part number</span>
                      <span
                        className="material-symbols-outlined search-leading-icon"
                        aria-hidden="true"
                      >
                        search
                      </span>
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Enter vehicle or part number"
                        className="search-input"
                      />
                    </label>

                    <button type="submit" className="primary-submit-btn">
                      <span>Search</span>
                    </button>
                  </form>
                ) : (
                  <form className="vehicle-form" onSubmit={handleVehicleSubmit}>
                    <select
                      aria-label="Vehicle Year"
                      value={vehicleYear}
                      onChange={(e) => setVehicleYear(e.target.value)}
                      className="vehicle-select"
                    >
                      <option>2022</option>
                      <option>2021</option>
                      <option>2020</option>
                      <option>2019</option>
                    </select>
                    <select
                      aria-label="Vehicle Make"
                      value={vehicleMake}
                      onChange={(e) => setVehicleMake(e.target.value)}
                      className="vehicle-select"
                    >
                      <option>Toyota</option>
                      <option>Ford</option>
                      <option>Honda</option>
                      <option>Subaru</option>
                    </select>
                    <select
                      aria-label="Vehicle Model"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="vehicle-select"
                    >
                      <option>Tacoma 3.5L V6</option>
                      <option>RAV4 Hybrid</option>
                      <option>Camry SE</option>
                    </select>
                    <button type="submit" className="primary-submit-btn">
                      <span>Find Parts</span>
                    </button>
                  </form>
                )}

                <div className="quick-searches">
                  <span className="quick-label">Popular searches:</span>
                  {QUICK_SEARCHES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      className="quick-chip"
                      onClick={() => handleQuickFill(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Service guarantees">
          <div className="container-wide trust-grid">
            <div className="trust-item">
              <span className="material-symbols-outlined trust-icon" aria-hidden="true">
                verified
              </span>
              <div>
                <div className="trust-title">Guaranteed Exact Fitment</div>
                <div className="trust-sub">VIN-matched against factory catalogs</div>
              </div>
            </div>

            <div className="trust-item">
              <span className="material-symbols-outlined trust-icon" aria-hidden="true">
                bolt
              </span>
              <div>
                <div className="trust-title">Next-Day Warehouse Dispatch</div>
                <div className="trust-sub">In-stock hubs ship same evening</div>
              </div>
            </div>

            <div className="trust-item">
              <span className="material-symbols-outlined trust-icon" aria-hidden="true">
                support_agent
              </span>
              <div>
                <div className="trust-title">ASE-Certified Parts Counter</div>
                <div className="trust-sub">Real specialists ready to verify</div>
              </div>
            </div>
          </div>
        </section>

        <section id="systems" className="systems-section">
          <div className="container-wide">
            <div className="section-header">
              <div>
                <h2 className="section-heading">Shop by Vehicle System</h2>
                <p className="section-sub">
                  Select a category to browse OEM-grade replacements and service kits.
                </p>
              </div>
              <a href="#popular" className="section-link">
                <span>View all categories</span>
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
            </div>

            <div className="systems-grid">
              {VEHICLE_SYSTEMS.map((system) => (
                <a
                  key={system.id}
                  href="#popular"
                  className="system-card"
                  onClick={() => setSearchQuery(system.query)}
                >
                  <div className="system-card-top">
                    <div className="system-card-icons">
                      <span className="material-symbols-outlined system-icon-main" aria-hidden="true">
                        {system.icon}
                      </span>
                      <span className="material-symbols-outlined system-icon-arrow" aria-hidden="true">
                        arrow_forward
                      </span>
                    </div>
                    <h3 className="system-title">{system.title}</h3>
                    <p className="system-desc">{system.description}</p>
                  </div>
                  <span className="system-count tabular-nums">{system.count}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="popular" className="parts-section">
          <div className="container-wide">
            <div className="section-header">
              <div>
                <h2 className="section-heading">Ready for Next-Day Dispatch</h2>
                <p className="section-sub">
                  Top-moving OEM and heavy-duty components stocked for immediate shipment.
                </p>
              </div>
            </div>

            <div className="parts-grid">
              {FEATURED_PARTS.map((part) => (
                <article key={part.sku} className="part-card">
                  <div className="part-card-body">
                    <div className="part-meta">
                      <span className="part-sku">{part.sku}</span>
                      <span className="part-pill">{part.badge}</span>
                    </div>
                    <h3 className="part-title">{part.title}</h3>
                    <p className="part-desc">{part.description}</p>
                  </div>

                  <footer className="part-footer">
                    <span className="part-price tabular-nums">{part.price}</span>
                    <button
                      type="button"
                      className="fitment-btn"
                      onClick={() => openAgentModal(part.query)}
                    >
                      Check Fitment
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container-wide footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">Anselm's</span>
            <span>Precision Auto Parts & Next-Day Fulfillment</span>
          </div>
          <div className="footer-meta">
            <span className="footer-hours tabular-nums">Counter Hours: Mon–Sat 7AM–8PM</span>
            <a href="#popular" className="footer-link">
              Warranty & Returns
            </a>
          </div>
        </div>
      </footer>

      <div className="floating-cta-root">
        {showPopover && (
          <div className="agent-popover" role="region" aria-label="Parts Counter Live">
            <div className="popover-header">
              <div className="popover-status">
                <span className="status-dot" aria-hidden="true" />
                <span>Parts Counter Live</span>
              </div>
              <button
                type="button"
                className="popover-close"
                aria-label="Close specialist chat"
                onClick={() => setShowPopover(false)}
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <p className="popover-copy">
              Have a VIN or tricky fitment question? An ASE-certified specialist can verify your
              part number in under 2 minutes.
            </p>
            <button
              type="button"
              className="popover-launch-btn"
              onClick={() => openAgentModal(searchQuery.trim())}
            >
              Start Live Counter Chat
            </button>
          </div>
        )}

        <button
          type="button"
          className="support-button"
          onClick={() => setShowPopover((prev) => !prev)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            support_agent
          </span>
          <span>Talk to an Agent!</span>
        </button>
      </div>

      {showSupport && (
        <LiveKitModal
          setShowSupport={setShowSupport}
          initialContext={supportContext}
        />
      )}
    </div>
  );
}

export default App;
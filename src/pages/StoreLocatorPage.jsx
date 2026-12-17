import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Compass,
  ExternalLink,
  Layers,
  MapPin,
  Phone,
  Search,
  X,
} from 'lucide-react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import productsBg from '../assets/products/products-bg.jpg';
import { SHOWROOMS } from '../data/showroomsData';
import {
  navigateToHomeSection,
  navigateToShowroomTour,
} from '../utils/navigation';
import './StoreLocatorPage.css';

function StoreLocatorPage() {
  const [selectedCity, setSelectedCity] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const cities = useMemo(() => {
    const unique = Array.from(new Set(SHOWROOMS.map((b) => b.city).filter(Boolean)));
    return ['All', ...unique];
  }, []);

  const filteredShowrooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SHOWROOMS.filter((branch) => {
      if (selectedCity !== 'All' && branch.city !== selectedCity) {
        return false;
      }
      if (!q) return true;
      const haystack = `${branch.name} ${branch.city} ${branch.address} ${branch.phone}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCity, searchQuery]);

  return (
    <div className="locator-page">
      <div className="locator-bg-layer" aria-hidden="true">
        <img src={productsBg} alt="" className="locator-bg-img" />
        <div className="locator-bg-vignette" />
      </div>

      <Header activePage="showrooms" />

      <main className="locator-main">
        <div className="locator-shell">
          <div className="locator-topbar">
            <button
              type="button"
              className="locator-back-btn"
              onClick={() => navigateToHomeSection('#home')}
            >
              <ArrowLeft size={15} strokeWidth={1.6} />
              <span>Back to Website</span>
            </button>
          </div>

          <header className="locator-hero-header">
            <span className="locator-eyebrow">Lalithaa Showrooms</span>
            <h1 className="locator-title">Find Your Showroom</h1>
            <p className="locator-subtitle">
              Select a showroom to explore its collections floor-by-floor in an
              interactive 360° virtual walkthrough.
            </p>
          </header>

          {/* City Filter & Branch Search Bar */}
          <section className="locator-controls-bar" aria-label="Filter showrooms">
            <div className="locator-city-pills" role="tablist" aria-label="Filter by city">
              {cities.map((city) => {
                const isActive = selectedCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`locator-city-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => setSelectedCity(city)}
                  >
                    {city === 'All' ? 'All Cities' : city}
                  </button>
                );
              })}
            </div>

            <div className="locator-search-wrap">
              <Search size={15} strokeWidth={1.6} className="locator-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search branch name, city, or street…"
                className="locator-search-input"
                aria-label="Search showrooms"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="locator-search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </section>

          {/* Full-Width Vertical Branch List (One Branch Per Row) */}
          <section className="locator-branch-list" aria-label="Showroom branches">
            {filteredShowrooms.length > 0 ? (
              filteredShowrooms.map((branch) => (
                <article key={branch.id} className="locator-branch-row">
                  {/* Left: Exterior Image */}
                  <div className="locator-row-media">
                    <img
                      src={branch.exteriorImage}
                      alt={`${branch.name} exterior`}
                      className="locator-row-img"
                    />
                    {branch.isDemo && (
                      <span className="locator-demo-badge">{branch.demoBadge}</span>
                    )}
                  </div>

                  {/* Middle: Branch Details */}
                  <div className="locator-row-details">
                    <div className="locator-row-head">
                      <span className="locator-row-city">{branch.city}</span>
                      <h2 className="locator-row-name">{branch.name}</h2>
                    </div>

                    <ul className="locator-row-meta">
                      <li>
                        <MapPin size={15} strokeWidth={1.5} className="locator-meta-icon" aria-hidden="true" />
                        <span>{branch.address}</span>
                      </li>
                      <li>
                        <Phone size={15} strokeWidth={1.5} className="locator-meta-icon" aria-hidden="true" />
                        <a href={`tel:${branch.phone.replace(/\s+/g, '')}`}>
                          {branch.phone}
                        </a>
                      </li>
                      <li>
                        <Clock size={15} strokeWidth={1.5} className="locator-meta-icon" aria-hidden="true" />
                        <span>{branch.hours}</span>
                      </li>
                    </ul>

                    {branch.floors?.length > 0 && (
                      <div className="locator-floors-meta">
                        <Layers size={14} strokeWidth={1.5} className="locator-meta-icon" aria-hidden="true" />
                        <span>
                          {branch.floors.map((f) => f.label).join(' · ')} ({branch.scenes.length} 360° Views)
                        </span>
                      </div>
                    )}

                    {branch.isDemo && (
                      <p className="locator-demo-note">{branch.demoDisclaimer}</p>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="locator-row-actions">
                    <button
                      type="button"
                      className="locator-btn-primary"
                      onClick={() => navigateToShowroomTour(branch.id)}
                    >
                      <Compass size={16} strokeWidth={1.6} />
                      <span>Explore 360° Showroom</span>
                    </button>

                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="locator-btn-secondary"
                    >
                      <ExternalLink size={15} strokeWidth={1.6} />
                      <span>View on Google Maps</span>
                    </a>
                  </div>
                </article>
              ))
            ) : (
              <div className="locator-empty-state">
                <p>No showrooms matched “{searchQuery}”.</p>
                <button
                  type="button"
                  className="locator-reset-btn"
                  onClick={() => {
                    setSelectedCity('All');
                    setSearchQuery('');
                  }}
                >
                  Reset Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default StoreLocatorPage;

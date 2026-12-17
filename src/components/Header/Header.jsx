import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import lalithaaLogo from '../../assets/banner/lalithaa-logo.png';
import {
  navigateToHomeSection,
  navigateToProducts,
  navigateToShowrooms,
} from '../../utils/navigation';
import './Header.css';

const CATEGORY_ITEMS = [
  { label: 'Rings', categoryId: 'rings', href: '#/products?category=rings' },
  { label: 'Necklaces', categoryId: 'necklaces', href: '#/products?category=necklaces' },
  { label: 'Earrings', categoryId: 'earrings', href: '#/products?category=earrings' },
  { label: 'Sets', categoryId: 'sets', href: '#/products?category=sets' },
  { label: 'Bangles', categoryId: 'bangles', href: '#/products?category=bangles' },
];

const NAV_LINKS = [
  { label: 'Home', href: '#home', page: 'home' },
  { label: 'Our Journey', href: '#about', page: 'home' },
  { label: 'Categories', href: '#/products', hasDropdown: true, page: 'products' },
  { label: 'Craftsmanship', href: '#craftsmanship', page: 'home' },
  { label: '4Cs', href: '#diamond-standard', page: 'home' },
  { label: 'Testimonials', href: '#testimonials', page: 'home' },
  { label: 'Find Store', href: '#/showrooms', page: 'showrooms' },
];

function Header({ activePage = 'home' }) {
  const headerRef = useRef(null);
  const dropdownRef = useRef(null);
  const closeTimeoutRef = useRef(null);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false);

  const openCollections = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setCollectionsOpen(true);
  };

  const scheduleCloseCollections = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setCollectionsOpen(false);
      closeTimeoutRef.current = null;
    }, 150);
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !headerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }
      );
    }, headerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setCollectionsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setCollectionsOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  return (
    <header ref={headerRef} className="site-header">
      <div className="header-inner">
        <div className="header-left">
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X size={20} strokeWidth={1.35} />
            ) : (
              <Menu size={20} strokeWidth={1.35} />
            )}
          </button>

          <a
            href="#home"
            className="brand-logo-link"
            aria-label="Lalithaa Jewellery Home"
            onClick={(e) => {
              e.preventDefault();
              navigateToHomeSection('#home');
            }}
          >
            <img
              src={lalithaaLogo}
              alt="Lalithaa Jewellery"
              className="brand-logo-img"
            />
            <span className="brand-subtitle">Jewellery</span>
          </a>

          <span className="header-divider" aria-hidden="true" />
        </div>

        <nav className="header-nav" aria-label="Primary navigation">
          <ul className="nav-list">
            {NAV_LINKS.map((item) => {
              if (item.hasDropdown) {
                return (
                  <li
                    key={item.label}
                    className="nav-item nav-item-dropdown"
                    ref={dropdownRef}
                    onMouseEnter={openCollections}
                    onMouseLeave={scheduleCloseCollections}
                  >
                    <button
                      type="button"
                      className={`nav-link nav-dropdown-trigger ${activePage === 'products' ? 'is-active' : ''}`}
                      aria-expanded={collectionsOpen}
                      aria-haspopup="true"
                      onClick={() => setCollectionsOpen((prev) => !prev)}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={14}
                        strokeWidth={1.35}
                        className={`nav-chevron ${collectionsOpen ? 'is-open' : ''}`}
                      />
                    </button>

                    {collectionsOpen && (
                      <ul className="collections-dropdown" role="menu">
                        {CATEGORY_ITEMS.map((subItem) => (
                          <li key={subItem.label} role="none">
                            <a
                              href={subItem.href}
                              role="menuitem"
                              className="dropdown-link"
                              onClick={(e) => {
                                e.preventDefault();
                                setCollectionsOpen(false);
                                navigateToProducts(subItem.categoryId);
                              }}
                            >
                              {subItem.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              }

              const isItemActive =
                (item.label === 'Home' && activePage === 'home') ||
                (item.page === 'showrooms' && activePage === 'showrooms');

              return (
                <li key={item.label} className="nav-item">
                  <a
                    href={item.href}
                    className={`nav-link ${isItemActive ? 'is-active' : ''}`}
                    aria-current={isItemActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      if (item.page === 'showrooms') {
                        navigateToShowrooms();
                      } else {
                        navigateToHomeSection(item.href);
                      }
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-action-btn desktop-only-action"
            aria-label="Search jewellery"
          >
            <Search size={19} strokeWidth={1.3} />
          </button>

          <button
            type="button"
            className="icon-action-btn desktop-only-action"
            aria-label="User profile"
          >
            <User size={19} strokeWidth={1.3} />
          </button>

          <button
            type="button"
            className="icon-action-btn"
            aria-label="Wishlist"
          >
            <Heart size={19} strokeWidth={1.3} />
          </button>

          <button
            type="button"
            className="icon-action-btn cart-action-btn"
            aria-label="Shopping bag with 0 items"
          >
            <ShoppingBag size={19} strokeWidth={1.3} />
            <span className="cart-badge" aria-hidden="true">
              0
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          className="mobile-nav-drawer"
          aria-label="Mobile navigation"
        >
          <ul className="mobile-nav-list">
            {NAV_LINKS.map((item) => {
              if (item.hasDropdown) {
                return (
                  <li key={item.label} className="mobile-nav-item">
                    <button
                      type="button"
                      className="mobile-nav-link mobile-dropdown-btn"
                      aria-expanded={mobileCollectionsOpen}
                      onClick={() => setMobileCollectionsOpen((prev) => !prev)}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.35}
                        className={`nav-chevron ${mobileCollectionsOpen ? 'is-open' : ''}`}
                      />
                    </button>
                    {mobileCollectionsOpen && (
                      <ul className="mobile-sublist">
                        {CATEGORY_ITEMS.map((subItem) => (
                          <li key={subItem.label}>
                            <a
                              href={subItem.href}
                              className="mobile-sublink"
                              onClick={(e) => {
                                e.preventDefault();
                                setMobileMenuOpen(false);
                                navigateToProducts(subItem.categoryId);
                              }}
                            >
                              {subItem.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              }

              const isMobileActive =
                (item.label === 'Home' && activePage === 'home') ||
                (item.page === 'showrooms' && activePage === 'showrooms');

              return (
                <li key={item.label} className="mobile-nav-item">
                  <a
                    href={item.href}
                    className={`mobile-nav-link ${isMobileActive ? 'is-active' : ''}`}
                    aria-current={isMobileActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      if (item.page === 'showrooms') {
                        navigateToShowrooms();
                      } else {
                        navigateToHomeSection(item.href);
                      }
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mobile-nav-extras">
            <button type="button" className="mobile-extra-btn" aria-label="Search jewellery">
              <Search size={17} strokeWidth={1.35} />
              <span>Search</span>
            </button>
            <button type="button" className="mobile-extra-btn" aria-label="User profile">
              <User size={17} strokeWidth={1.35} />
              <span>Account</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;

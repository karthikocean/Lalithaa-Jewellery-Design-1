import {
  ArrowRight,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import lalithaaLogo from '../../assets/banner/lalithaa-logo.png';
import { navigateToShowrooms } from '../../utils/navigation';
import './Footer.css';

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Our Journey', href: '#about' },
  { label: 'Collections', href: '#collections' },
  { label: 'Craftsmanship', href: '#craftsmanship' },
  { label: 'The 4Cs', href: '#diamond-standard' },
  { label: 'Testimonials', href: '#testimonials' },
];

const SOCIAL_LINKS = [
  { label: 'Instagram', href: '#instagram', Icon: InstagramIcon },
  { label: 'Facebook', href: '#facebook', Icon: FacebookIcon },
  { label: 'YouTube', href: '#youtube', Icon: YoutubeIcon },
  { label: 'LinkedIn', href: '#linkedin', Icon: LinkedinIcon },
];

function DiamondHeadingDivider() {
  return (
    <div className="footer-heading-divider" aria-hidden="true">
      <span className="footer-heading-line" />
      <svg width="14" height="12" viewBox="0 0 14 12" fill="none">
        <polygon
          points="3,1 11,1 13,4.5 7,11 1,4.5"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <path d="M1 4.5H13M3 1L4.5 4.5L7 11L9.5 4.5L11 1" stroke="#E5E3DD" strokeWidth="0.7" />
      </svg>
      <span className="footer-heading-line" />
    </div>
  );
}

function QrCodeSvg({ label }) {
  return (
    <svg
      className="footer-qr-svg"
      viewBox="0 0 42 42"
      role="img"
      aria-label={label}
    >
      <rect width="42" height="42" rx="3" fill="#F5F3EF" />
      <rect x="4" y="4" width="11" height="11" fill="none" stroke="#090C0F" strokeWidth="2" />
      <rect x="7" y="7" width="5" height="5" fill="#090C0F" />
      <rect x="27" y="4" width="11" height="11" fill="none" stroke="#090C0F" strokeWidth="2" />
      <rect x="30" y="7" width="5" height="5" fill="#090C0F" />
      <rect x="4" y="27" width="11" height="11" fill="none" stroke="#090C0F" strokeWidth="2" />
      <rect x="7" y="30" width="5" height="5" fill="#090C0F" />
      <path
        d="M18 5h3v3h-3zM22 8h3v3h-3zM18 12h6v3h-6zM5 18h4v3H5zM11 18h5v3h-5zM19 18h5v5h-5zM27 18h4v3h-4zM34 18h4v4h-4zM18 26h4v4h-4zM25 24h5v3h-5zM32 25h6v3h-6zM20 33h5v5h-5zM28 31h4v7h-4zM34 32h4v6h-4z"
        fill="#090C0F"
      />
    </svg>
  );
}

function ShowroomMapSvg() {
  return (
    <svg
      className="footer-map-svg"
      width="74"
      height="54"
      viewBox="0 0 74 54"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M37 4C31.5 4 27 8.5 27 14C27 21.5 37 32 37 32C37 32 47 21.5 47 14C47 8.5 42.5 4 37 4Z"
        stroke="#FFFFFF"
        strokeWidth="1.4"
      />
      <circle cx="37" cy="14" r="3.8" stroke="#FFFFFF" strokeWidth="1.3" />
      <path
        d="M15 31L27 27L47 33L59 29L69 47L48 51L26 45L6 49L15 31Z"
        stroke="#D1CFCA"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M27 27L26 45M47 33L48 51" stroke="#D1CFCA" strokeWidth="1" opacity="0.7" />
    </svg>
  );
}

function Footer() {
  return (
    <footer className="site-footer" id="stores">
      <div className="footer-top-line" aria-hidden="true" />
      <div className="footer-inner">
        {/* 5-Column Main Grid */}
        <div className="footer-main-grid">
          {/* Column 1: Brand */}
          <div className="footer-col footer-col-brand">
            <a href="#home" className="footer-logo-wrap" aria-label="Lalithaa Jewellery Home">
              <img src={lalithaaLogo} alt="Lalithaa Jewellery" className="footer-logo-img" />
              <span className="footer-logo-sub">JEWELLERY</span>
            </a>

            <p className="footer-tagline">
              A Legacy of Purity,
              <br />
              Trust and Timeless Beauty.
            </p>

            <DiamondHeadingDivider />
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-col">
            <h3 className="footer-col-title">Quick Links</h3>
            <DiamondHeadingDivider />
            <ul className="footer-links-list">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="footer-link-item">
                    <span>{link.label}</span>
                    <ChevronRight size={14} strokeWidth={1.4} className="footer-link-chevron" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Us */}
          <div className="footer-col">
            <h3 className="footer-col-title">Contact Us</h3>
            <DiamondHeadingDivider />
            <ul className="footer-contact-list">
              <li className="footer-contact-item">
                <Phone size={16} strokeWidth={1.4} className="footer-contact-icon" aria-hidden="true" />
                <a href="tel:+914442121000" className="footer-contact-link">
                  +91 44 4212 1000
                </a>
              </li>
              <li className="footer-contact-item">
                <Mail size={16} strokeWidth={1.4} className="footer-contact-icon" aria-hidden="true" />
                <a href="mailto:info@lalithaajewellery.com" className="footer-contact-link">
                  info@lalithaajewellery.com
                </a>
              </li>
              <li className="footer-contact-item">
                <MapPin size={16} strokeWidth={1.4} className="footer-contact-icon" aria-hidden="true" />
                <span className="footer-contact-address">
                  No. 123, Mount Road,
                  <br />
                  Chennai – 600 002,
                  <br />
                  Tamil Nadu, India.
                </span>
              </li>
            </ul>
          </div>

          {/* Column 4: Find a Showroom */}
          <div className="footer-col footer-col-center">
            <h3 className="footer-col-title">Find a Showroom</h3>
            <DiamondHeadingDivider />
            <ShowroomMapSvg />
            <p className="footer-showroom-text">
              Locate Our
              <br />
              Nearest Showroom
            </p>
            <a
              href="#/showrooms"
              className="footer-store-btn"
              onClick={(e) => {
                e.preventDefault();
                navigateToShowrooms();
              }}
            >
              <span>Find Store</span>
              <ArrowRight size={14} strokeWidth={1.5} />
            </a>
          </div>

          {/* Column 5: Get Our App */}
          <div className="footer-col footer-col-center">
            <h3 className="footer-col-title">Get Our App</h3>
            <DiamondHeadingDivider />
            <p className="footer-app-text">
              Explore collections, offers
              <br />
              and more on the go!
            </p>
            <div className="footer-qr-row">
              <QrCodeSvg label="Download Lalithaa Jewellery on App Store QR Code" />
              <QrCodeSvg label="Download Lalithaa Jewellery on Google Play QR Code" />
            </div>
            <div className="footer-store-badges">
              <a href="#app-store" className="footer-badge-btn" aria-label="Download on the App Store">
                <span className="footer-badge-small">Download on the</span>
                <span className="footer-badge-big">App Store</span>
              </a>
              <a href="#google-play" className="footer-badge-btn" aria-label="Get it on Google Play">
                <span className="footer-badge-small">GET IT ON</span>
                <span className="footer-badge-big">Google Play</span>
              </a>
            </div>
          </div>
        </div>

        {/* Follow Us Bar */}
        <div className="footer-social-bar">
          <h4 className="footer-social-title">Follow Us</h4>
          <div className="footer-social-icons">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="footer-social-btn"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="footer-bottom-bar">
          <p className="footer-copyright">
            &copy; 2026 Lalithaa Jewellery. All Rights Reserved.
          </p>

          <nav className="footer-legal-nav" aria-label="Legal navigation">
            <a href="#privacy" className="footer-legal-link">
              Privacy Policy
            </a>
            <span className="footer-legal-sep" aria-hidden="true">|</span>
            <a href="#terms" className="footer-legal-link">
              Terms &amp; Conditions
            </a>
            <span className="footer-legal-sep" aria-hidden="true">|</span>
            <a href="#sitemap" className="footer-legal-link">
              Sitemap
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

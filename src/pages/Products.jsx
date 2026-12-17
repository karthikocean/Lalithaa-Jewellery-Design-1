import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowDownUp, ArrowRight, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import ProductFilters from '../components/Products/ProductFilters';
import ProductCard from '../components/Products/ProductCard';
import GlbViewer from '../components/shared/GlbViewer';
import productsBg from '../assets/products/products-bg.jpg';
import pedestalStage from '../assets/products/pedestal-stage.jpg';
import { CATEGORY_META, PRODUCTS, formatINR } from '../data/productsData';
import { navigateToProductDetail, navigateToProducts } from '../utils/navigation';
import './Products.css';

const DEFAULT_FILTERS = {
  category: 'all',
  metal: 'All',
  gemstone: 'All',
  priceRange: 'all',
  occasion: 'All',
  search: '',
};

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'carat-desc', label: 'Highest Carat' },
];

function ProductsLotusDivider() {
  return (
    <div className="products-lotus-divider" aria-hidden="true">
      <span className="products-lotus-line" />
      <svg
        className="products-lotus-svg"
        width="28"
        height="20"
        viewBox="0 0 28 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 2C15.8 5.2 16.5 8.4 14 12.5C11.5 8.4 12.2 5.2 14 2Z"
          stroke="#FFFFFF"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14 12.5C11 10.6 8.4 7.8 7.5 4.8C10.5 5.4 12.6 7.5 14 12.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14 12.5C17 10.6 19.6 7.8 20.5 4.8C17.5 5.4 15.4 7.5 14 12.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M14 13.5C9.8 13.2 5.6 11.4 3.5 8.8C6.6 8.9 10.2 10.3 14 13.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M14 13.5C18.2 13.2 22.4 11.4 24.5 8.8C21.4 8.9 17.8 10.3 14 13.5Z"
          stroke="#E5E3DD"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M9 15.6C11.5 16.8 16.5 16.8 19 15.6"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>
      <span className="products-lotus-line" />
    </div>
  );
}

function matchesPriceRange(price, rangeId) {
  switch (rangeId) {
    case 'under-150':
      return price < 150000;
    case '150-350':
      return price >= 150000 && price <= 350000;
    case '350-600':
      return price > 350000 && price <= 600000;
    case 'above-600':
      return price > 600000;
    default:
      return true;
  }
}

function Products({ initialCategory = 'all' }) {
  const pageRef = useRef(null);
  const showcaseHeroRef = useRef(null);
  const gridRef = useRef(null);
  const floatingOverlayRef = useRef(null);
  const floatingPieceRef = useRef(null);
  const hoverSourceRectRef = useRef(null);
  const hoverLeaveTimerRef = useRef(null);
  const isSidePreviewHoveredRef = useRef(false);
  const isCardHoveredRef = useRef(false);
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: initialCategory || 'all',
  });
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [previewProductId, setPreviewProductId] = useState(null);
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [pinnedProduct, setPinnedProduct] = useState(null);
  const [centerLightboxProduct, setCenterLightboxProduct] = useState(null);
  const [isHeroOutOfView, setIsHeroOutOfView] = useState(false);

  const activeLeftProduct = hoveredProduct || pinnedProduct;

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      category: initialCategory || 'all',
    }));
    setPreviewProductId(null);
    setHoveredProduct(null);
    setPinnedProduct(null);
    setCenterLightboxProduct(null);
  }, [initialCategory]);

  useEffect(() => {
    if (!centerLightboxProduct) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setCenterLightboxProduct(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [centerLightboxProduct]);

  useEffect(() => {
    const heroEl = showcaseHeroRef.current;
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroOutOfView(!entry.isIntersecting);
      },
      { threshold: 0.15 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = { all: PRODUCTS.length };
    PRODUCTS.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const list = PRODUCTS.filter((item) => {
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }
      if (filters.metal !== 'All' && item.metal !== filters.metal) {
        return false;
      }
      if (filters.gemstone !== 'All' && item.gemstone !== filters.gemstone) {
        return false;
      }
      if (filters.occasion !== 'All' && item.occasion !== filters.occasion) {
        return false;
      }
      if (!matchesPriceRange(item.price, filters.priceRange)) {
        return false;
      }
      if (query) {
        const haystack = `${item.name} ${item.tagline} ${item.metal} ${item.gemstone} ${item.sku}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'carat-desc') {
      return [...list].sort(
        (a, b) => parseFloat(b.carat) - parseFloat(a.carat)
      );
    }
    return list;
  }, [filters, sortBy]);

  const activeShowcaseProduct = useMemo(() => {
    if (!filteredProducts.length) return PRODUCTS[0];
    return (
      filteredProducts.find((item) => item.id === previewProductId) ||
      filteredProducts[0]
    );
  }, [filteredProducts, previewProductId]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category !== 'all') count += 1;
    if (filters.metal !== 'All') count += 1;
    if (filters.gemstone !== 'All') count += 1;
    if (filters.priceRange !== 'all') count += 1;
    if (filters.occasion !== 'All') count += 1;
    if (filters.search.trim()) count += 1;
    return count;
  }, [filters]);

  const handleFilterChange = (key, value) => {
    if (key === 'category') {
      navigateToProducts(value);
      setPreviewProductId(null);
    }
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    navigateToProducts('all');
    setFilters(DEFAULT_FILTERS);
    setPreviewProductId(null);
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll('.product-card-slot');
    if (!cards.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 26, rotateX: 8 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.65,
          stagger: 0.045,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [filters, sortBy]);

  const activeLeftProductId = activeLeftProduct?.id || null;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (
      prefersReducedMotion ||
      !activeLeftProductId ||
      !floatingPieceRef.current ||
      !floatingOverlayRef.current
    ) {
      return;
    }

    const overlayRect = floatingOverlayRef.current.getBoundingClientRect();
    const srcRect = hoverSourceRectRef.current;

    const targetX = overlayRect.left + overlayRect.width / 2;
    const targetY = overlayRect.top + overlayRect.height / 2;
    const dx = srcRect
      ? srcRect.left + srcRect.width / 2 - targetX
      : 220;
    const dy = srcRect
      ? srcRect.top + srcRect.height * 0.28 - targetY
      : 40;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        floatingPieceRef.current,
        {
          x: dx,
          y: dy,
          scale: 0.38,
          opacity: 0.25,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.56,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, floatingOverlayRef);

    return () => ctx.revert();
  }, [activeLeftProductId]);

  useEffect(() => {
    return () => {
      if (hoverLeaveTimerRef.current) {
        clearTimeout(hoverLeaveTimerRef.current);
      }
    };
  }, []);

  const scheduleHoverClear = () => {
    if (hoverLeaveTimerRef.current) {
      clearTimeout(hoverLeaveTimerRef.current);
    }
    hoverLeaveTimerRef.current = setTimeout(() => {
      if (!isCardHoveredRef.current && !isSidePreviewHoveredRef.current) {
        hoverSourceRectRef.current = null;
        setHoveredProduct(null);
      }
    }, 200);
  };

  const meta = CATEGORY_META[filters.category] || CATEGORY_META.all;

  return (
    <div ref={pageRef} className="products-page">
      {/* Reference Silk-Wave & Diamond Backdrop */}
      <div className="products-bg-layer" aria-hidden="true">
        <img src={productsBg} alt="" className="products-bg-img" />
        <div className="products-bg-vignette" />
      </div>

      <Header activePage="products" activeCategory={filters.category} />

      <main className="products-main">
        {/* Full-Width Top Showcase Banner */}
        <section
          ref={showcaseHeroRef}
          className="products-showcase-hero"
          aria-label="Featured category showcase"
        >
          <div className="showcase-hero-inner">
            <div className="showcase-copy-col">
              <div className="products-eyebrow">
                <span className="products-eyebrow-line" aria-hidden="true" />
                <span className="products-eyebrow-text">{meta.eyebrow}</span>
                <span className="products-eyebrow-line" aria-hidden="true" />
              </div>

              <h1 className="products-heading">
                <span className="products-heading-white">{meta.titleWhite} </span>
                <span className="products-heading-italic">{meta.titleGold}</span>
              </h1>

              <ProductsLotusDivider />

              <p className="products-subtitle">{meta.subtitle}</p>

              {activeShowcaseProduct && (
                <button
                  key={activeShowcaseProduct.id}
                  type="button"
                  className="showcase-active-meta"
                  onClick={() => navigateToProductDetail(activeShowcaseProduct.id)}
                >
                  <span className="showcase-active-badge">Featured Creation</span>
                  <h2 className="showcase-active-name">{activeShowcaseProduct.name}</h2>
                  <p className="showcase-active-specs">
                    <span>{activeShowcaseProduct.metal}</span>
                    <span className="showcase-dot">•</span>
                    <span>{activeShowcaseProduct.carat}</span>
                    <span className="showcase-dot">•</span>
                    <strong>{formatINR(activeShowcaseProduct.price)}</strong>
                  </p>
                </button>
              )}
            </div>

            {/* Right 3D Illuminated Crescent Pedestal */}
            <div className="showcase-stage-col">
              <div
                className={`showcase-pedestal-card ${activeShowcaseProduct?.glbUrl ? 'is-glb-active' : ''}`}
                {...(!activeShowcaseProduct?.glbUrl
                  ? {
                      role: 'button',
                      tabIndex: 0,
                      'aria-label': activeShowcaseProduct
                        ? `View details for ${activeShowcaseProduct.name}`
                        : 'View featured product details',
                      onClick: () => {
                        if (activeShowcaseProduct) {
                          navigateToProductDetail(activeShowcaseProduct.id);
                        }
                      },
                      onKeyDown: (e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && activeShowcaseProduct) {
                          e.preventDefault();
                          navigateToProductDetail(activeShowcaseProduct.id);
                        }
                      },
                    }
                  : {})}
              >
                <img
                  src={pedestalStage}
                  alt=""
                  aria-hidden="true"
                  className="showcase-pedestal-bg"
                />
                {activeShowcaseProduct && (
                  <div
                    key={activeShowcaseProduct.id}
                    className={`showcase-piece-wrap ${activeShowcaseProduct.glbUrl ? 'is-glb' : ''}`}
                  >
                    {activeShowcaseProduct.glbUrl ? (
                      <GlbViewer
                        glbUrl={activeShowcaseProduct.glbUrl}
                        posterImage={activeShowcaseProduct.image}
                        alt={activeShowcaseProduct.name}
                        autoRotate
                        autoRotateSpeed={1.6}
                        enableZoom={false}
                        paused={isHeroOutOfView || Boolean(centerLightboxProduct)}
                        showControlsHint
                        hintText="Drag to rotate · Click for details"
                        onClick={() => navigateToProductDetail(activeShowcaseProduct.id)}
                      />
                    ) : (
                      <img
                        src={activeShowcaseProduct.image}
                        alt={activeShowcaseProduct.name}
                        className="showcase-piece-img"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Two-Column Catalog Layout */}
        <section
          className={`products-catalog-shell ${isHeroOutOfView ? 'is-scrolled-past-hero' : ''}`}
        >
          {mobileFiltersOpen && (
            <div
              className="filters-backdrop"
              aria-hidden="true"
              onClick={() => setMobileFiltersOpen(false)}
            />
          )}

          <div className="products-left-rail">
            <ProductFilters
              filters={filters}
              categoryCounts={categoryCounts}
              activeFilterCount={activeFilterCount}
              onChangeFilter={handleFilterChange}
              onResetFilters={handleResetFilters}
              mobileOpen={mobileFiltersOpen}
              onCloseMobile={() => setMobileFiltersOpen(false)}
              activePreviewProduct={activeLeftProduct}
              showPreview={Boolean(activeLeftProduct)}
              isPinned={Boolean(pinnedProduct && !hoveredProduct)}
              onOpenZoom={() => {
                if (activeLeftProduct) {
                  setCenterLightboxProduct(activeLeftProduct);
                }
              }}
              onOpenDetail={(prod) => {
                if (prod?.id) {
                  navigateToProductDetail(prod.id);
                }
              }}
              onClearPinned={() => setPinnedProduct(null)}
              onPreviewHoverChange={(isHovering) => {
                isSidePreviewHoveredRef.current = isHovering;
                if (isHovering && hoverLeaveTimerRef.current) {
                  clearTimeout(hoverLeaveTimerRef.current);
                } else if (!isHovering) {
                  scheduleHoverClear();
                }
              }}
              previewRef={floatingOverlayRef}
              previewPieceRef={floatingPieceRef}
            />
          </div>

          <div className="products-content-col">
            {/* Toolbar */}
            <div className="products-toolbar">
              <div className="toolbar-left">
                <button
                  type="button"
                  className="mobile-filter-trigger"
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <SlidersHorizontal size={15} strokeWidth={1.5} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="mobile-filter-badge">{activeFilterCount}</span>
                  )}
                </button>

                <p className="products-count-text">
                  Showing <strong>{filteredProducts.length}</strong> of{' '}
                  <strong>{PRODUCTS.length}</strong> Creations
                </p>
              </div>

              <div className="toolbar-right">
                <span className="flip-tip-pill">
                  <Sparkles size={12} strokeWidth={1.6} />
                  <span>Hover for 360° · Click for details</span>
                </span>

                <label className="sort-select-wrap" htmlFor="product-sort">
                  <ArrowDownUp size={14} strokeWidth={1.5} />
                  <select
                    id="product-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                    aria-label="Sort jewellery creations"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterCount > 0 && (
              <div className="active-chips-bar">
                {filters.category !== 'all' && (
                  <button
                    type="button"
                    className="active-chip"
                    onClick={() => handleFilterChange('category', 'all')}
                  >
                    <span>Category: {filters.category}</span>
                    <X size={12} />
                  </button>
                )}
                {filters.metal !== 'All' && (
                  <button
                    type="button"
                    className="active-chip"
                    onClick={() => handleFilterChange('metal', 'All')}
                  >
                    <span>{filters.metal}</span>
                    <X size={12} />
                  </button>
                )}
                {filters.gemstone !== 'All' && (
                  <button
                    type="button"
                    className="active-chip"
                    onClick={() => handleFilterChange('gemstone', 'All')}
                  >
                    <span>{filters.gemstone}</span>
                    <X size={12} />
                  </button>
                )}
                {filters.occasion !== 'All' && (
                  <button
                    type="button"
                    className="active-chip"
                    onClick={() => handleFilterChange('occasion', 'All')}
                  >
                    <span>{filters.occasion}</span>
                    <X size={12} />
                  </button>
                )}
                {filters.priceRange !== 'all' && (
                  <button
                    type="button"
                    className="active-chip"
                    onClick={() => handleFilterChange('priceRange', 'all')}
                  >
                    <span>Price Filtered</span>
                    <X size={12} />
                  </button>
                )}
              </div>
            )}

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div ref={gridRef} className="products-grid">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    isPreviewed={activeShowcaseProduct?.id === product.id}
                    onPreview={() => setPreviewProductId(product.id)}
                    onHoverChange={(isHovered, rect) => {
                      isCardHoveredRef.current = isHovered;
                      if (isHovered) {
                        if (hoverLeaveTimerRef.current) {
                          clearTimeout(hoverLeaveTimerRef.current);
                        }
                        hoverSourceRectRef.current = rect;
                        setHoveredProduct(product);
                      } else {
                        scheduleHoverClear();
                      }
                    }}
                    onSelect={(rect) => {
                      hoverSourceRectRef.current = rect;
                      setPinnedProduct(product);
                    }}
                    onOpenDetail={() => navigateToProductDetail(product.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="products-empty-state">
                <h2 className="empty-title">No Matching Creations Found</h2>
                <p className="empty-desc">
                  Adjust or reset your refinement filters to explore all{' '}
                  {PRODUCTS.length} Lalithaa masterpieces.
                </p>
                <button
                  type="button"
                  className="empty-reset-btn"
                  onClick={handleResetFilters}
                >
                  View All Collections
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Center-Screen 3D Zoom Lightbox */}
      {centerLightboxProduct && (
        <div
          className="center-zoom-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={centerLightboxProduct.name}
          onClick={() => setCenterLightboxProduct(null)}
        >
          <div
            className="center-zoom-stage"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="center-zoom-close-btn"
              aria-label="Close 3D preview"
              onClick={() => setCenterLightboxProduct(null)}
            >
              <X size={18} strokeWidth={1.6} />
            </button>

            <div className="center-zoom-crescent" aria-hidden="true" />
            <div className="center-zoom-pedestal" aria-hidden="true">
              <span className="center-zoom-pedestal-top" />
              <span className="center-zoom-pedestal-body" />
            </div>

            <div className={`center-zoom-piece-wrap ${centerLightboxProduct.glbUrl ? 'is-glb' : ''}`}>
              {centerLightboxProduct.glbUrl ? (
                <GlbViewer
                  key={centerLightboxProduct.id}
                  glbUrl={centerLightboxProduct.glbUrl}
                  posterImage={centerLightboxProduct.image}
                  alt={centerLightboxProduct.name}
                  autoRotate
                  autoRotateSpeed={1.7}
                  enableZoom
                  showControlsHint
                  hintText="Drag to rotate · Scroll to zoom"
                />
              ) : (
                <img
                  src={centerLightboxProduct.image}
                  alt={centerLightboxProduct.name}
                  className="center-zoom-piece-img"
                />
              )}
            </div>

            <div className="center-zoom-info">
              <span className="center-zoom-sku">
                {centerLightboxProduct.metal} · {centerLightboxProduct.carat}
              </span>
              <h2 className="center-zoom-title">{centerLightboxProduct.name}</h2>
              <p className="center-zoom-price">
                {formatINR(centerLightboxProduct.price)}
              </p>

              <button
                type="button"
                className="center-zoom-detail-btn"
                onClick={() => {
                  const id = centerLightboxProduct.id;
                  setCenterLightboxProduct(null);
                  navigateToProductDetail(id);
                }}
              >
                <span>View Product Details</span>
                <ArrowRight size={15} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Products;

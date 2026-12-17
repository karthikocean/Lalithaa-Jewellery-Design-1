import { ArrowUpRight, Box, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import pedestalStage from '../../assets/products/pedestal-stage.jpg';
import { getCachedSnapshot } from '../../utils/glbLoaderCache';
import GlbViewer from '../shared/GlbViewer';
import './ProductFilters.css';

export const CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Collections' },
  { id: 'rings', label: 'Rings' },
  { id: 'necklaces', label: 'Necklaces' },
  { id: 'earrings', label: 'Earrings' },
  { id: 'sets', label: 'Sets' },
  { id: 'bangles', label: 'Bangles' },
];

export const METAL_OPTIONS = [
  'All',
  '18K Yellow Gold',
  '22K Heritage Gold',
  '18K Rose Gold',
  'Platinum & Gold',
];

export const GEMSTONE_OPTIONS = [
  'All',
  'Diamond',
  'Emerald',
  'Ruby',
  'Polki & Pearl',
];

export const PRICE_RANGES = [
  { id: 'all', label: 'All Prices' },
  { id: 'under-150', label: 'Under ₹1,50,000' },
  { id: '150-350', label: '₹1,50,000 – ₹3,50,000' },
  { id: '350-600', label: '₹3,50,000 – ₹6,00,000' },
  { id: 'above-600', label: 'Above ₹6,00,000' },
];

export const OCCASION_OPTIONS = [
  'All',
  'Bridal',
  'Festive',
  'Cocktail',
  'Everyday Luxury',
];

function ProductFilters({
  filters,
  categoryCounts,
  activeFilterCount,
  onChangeFilter,
  onResetFilters,
  mobileOpen,
  onCloseMobile,
  activePreviewProduct = null,
  showPreview = false,
  isPinned = false,
  onOpenZoom,
  onOpenDetail,
  onClearPinned,
  onPreviewHoverChange,
  previewRef,
  previewPieceRef,
}) {
  return (
    <aside
      className={`product-filters-sidebar ${mobileOpen ? 'is-mobile-open' : ''}`}
      aria-label="Filter jewellery products"
    >
      <div className="filters-header">
        <div className="filters-title-group">
          <SlidersHorizontal size={16} strokeWidth={1.5} className="filters-icon" />
          <h2 className="filters-heading">Refine Selection</h2>
        </div>

        <div className="filters-header-actions">
          {activeFilterCount > 0 && (
            <button
              type="button"
              className="filters-reset-btn"
              onClick={onResetFilters}
            >
              <RotateCcw size={13} strokeWidth={1.5} />
              <span>Reset ({activeFilterCount})</span>
            </button>
          )}
          <button
            type="button"
            className="filters-mobile-close"
            aria-label="Close filters"
            onClick={onCloseMobile}
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="filter-group">
        <label htmlFor="product-search" className="filter-label">
          Search Design
        </label>
        <div className="filter-search-box">
          <Search size={15} strokeWidth={1.4} className="filter-search-icon" />
          <input
            id="product-search"
            type="text"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Solitaire, emerald, kundan..."
            className="filter-search-input"
          />
          {filters.search && (
            <button
              type="button"
              className="filter-search-clear"
              aria-label="Clear search"
              onClick={() => onChangeFilter('search', '')}
            >
              <X size={13} strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* Inline 3D Pedestal Preview (smoothly opens inside filter box below Search Design) */}
      <div
        ref={previewRef}
        className={`filter-pedestal-accordion ${showPreview && activePreviewProduct ? 'is-visible' : ''}`}
        aria-hidden={!showPreview || !activePreviewProduct}
        onMouseEnter={() => onPreviewHoverChange?.(true)}
        onMouseLeave={() => onPreviewHoverChange?.(false)}
      >
        <div className="filter-pedestal-accordion-inner">
          <div
            className={`filter-pedestal-stage ${activePreviewProduct?.glbUrl ? 'is-glb-active' : ''}`}
            {...(!activePreviewProduct?.glbUrl
              ? {
                  role: 'button',
                  tabIndex: showPreview && activePreviewProduct ? 0 : -1,
                  'aria-label': activePreviewProduct
                    ? `Zoom ${activePreviewProduct.name} in 3D view`
                    : undefined,
                  onClick: () => activePreviewProduct && onOpenZoom?.(),
                  onKeyDown: (e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && activePreviewProduct) {
                      e.preventDefault();
                      onOpenZoom?.();
                    }
                  },
                }
              : {})}
          >
            {activePreviewProduct && onOpenDetail && (
              <button
                type="button"
                className="filter-pedestal-detail-pill"
                aria-label={`View details for ${activePreviewProduct.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetail(activePreviewProduct);
                }}
              >
                <span>Details</span>
                <ArrowUpRight size={11} strokeWidth={1.8} />
              </button>
            )}

            {isPinned && (
              <button
                type="button"
                className="filter-pedestal-unpin"
                aria-label="Close pinned preview"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearPinned?.();
                }}
              >
                <X size={12} strokeWidth={1.6} />
              </button>
            )}

            <img
              src={pedestalStage}
              alt=""
              aria-hidden="true"
              className="filter-pedestal-bg"
            />

            {activePreviewProduct && (
              <div
                ref={previewPieceRef}
                key={activePreviewProduct.id}
                className={`filter-pedestal-piece-wrap ${activePreviewProduct.glbUrl ? 'is-glb' : ''}`}
              >
                {activePreviewProduct.glbUrl ? (
                  <GlbViewer
                    glbUrl={activePreviewProduct.glbUrl}
                    posterImage={
                      getCachedSnapshot(activePreviewProduct.glbUrl) ||
                      activePreviewProduct.image
                    }
                    alt={activePreviewProduct.name}
                    autoRotate
                    autoRotateSpeed={2.2}
                    enableZoom={false}
                    cameraPosition={[1.45, 1.95, 3.25]}
                    onClick={() => onOpenZoom?.()}
                  />
                ) : (
                  <img
                    src={activePreviewProduct.image}
                    alt={activePreviewProduct.name}
                    className="filter-pedestal-piece-img"
                  />
                )}
              </div>
            )}

            <button
              type="button"
              className="filter-zoom-pill"
              onClick={(e) => {
                e.stopPropagation();
                if (activePreviewProduct) onOpenZoom?.();
              }}
            >
              <Box size={11} strokeWidth={1.6} />
              <span>{activePreviewProduct?.glbUrl ? '360° · CLICK TO ZOOM' : 'CLICK TO ZOOM 3D'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category */}
      <div className="filter-group">
        <span className="filter-label">Category</span>
        <div className="filter-category-list">
          {CATEGORY_OPTIONS.map((cat) => {
            const isActive = filters.category === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                className={`filter-category-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => onChangeFilter('category', cat.id)}
              >
                <span>{cat.label}</span>
                <span className="filter-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metal Purity */}
      <div className="filter-group">
        <span className="filter-label">Metal Purity</span>
        <div className="filter-chip-grid">
          {METAL_OPTIONS.map((metal) => (
            <button
              key={metal}
              type="button"
              className={`filter-chip ${filters.metal === metal ? 'is-active' : ''}`}
              onClick={() => onChangeFilter('metal', metal)}
            >
              {metal}
            </button>
          ))}
        </div>
      </div>

      {/* Gemstone */}
      <div className="filter-group">
        <span className="filter-label">Primary Stone</span>
        <div className="filter-chip-grid">
          {GEMSTONE_OPTIONS.map((stone) => (
            <button
              key={stone}
              type="button"
              className={`filter-chip ${filters.gemstone === stone ? 'is-active' : ''}`}
              onClick={() => onChangeFilter('gemstone', stone)}
            >
              {stone}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="filter-group">
        <span className="filter-label">Price Range</span>
        <div className="filter-radio-list">
          {PRICE_RANGES.map((range) => {
            const isSelected = filters.priceRange === range.id;
            return (
              <button
                key={range.id}
                type="button"
                className={`filter-radio-btn ${isSelected ? 'is-active' : ''}`}
                onClick={() => onChangeFilter('priceRange', range.id)}
              >
                <span className="filter-radio-dot" aria-hidden="true" />
                <span>{range.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion */}
      <div className="filter-group">
        <span className="filter-label">Occasion</span>
        <div className="filter-chip-grid">
          {OCCASION_OPTIONS.map((occasion) => (
            <button
              key={occasion}
              type="button"
              className={`filter-chip ${filters.occasion === occasion ? 'is-active' : ''}`}
              onClick={() => onChangeFilter('occasion', occasion)}
            >
              {occasion}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default ProductFilters;

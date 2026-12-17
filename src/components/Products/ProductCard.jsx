import { useState } from 'react';
import { Heart, RotateCw, ShoppingBag, Sparkles } from 'lucide-react';
import { formatINR } from '../../data/productsData';
import { getCachedSnapshot } from '../../utils/glbLoaderCache';
import './ProductCard.css';

function ProductCard({ product, index, isPreviewed = false, onPreview, onHoverChange, onSelect, onOpenDetail }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const cardImage = getCachedSnapshot(product.glbUrl) || product.image;

  const handleToggleFlip = (e) => {
    e?.stopPropagation?.();
    onPreview?.();
    onSelect?.(e?.currentTarget?.getBoundingClientRect?.() || null);
    setIsFlipped((prev) => !prev);
  };

  const handleOpenDetails = () => {
    onPreview?.();
    onOpenDetail?.();
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    setIsWishlisted((prev) => !prev);
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <article
      className={`product-card-slot ${isFlipped ? 'is-flipped' : ''} ${isPreviewed ? 'is-previewed' : ''}`}
      style={{ '--float-delay': `${(index % 5) * -0.7}s` }}
      onMouseEnter={(e) => {
        onPreview?.();
        onHoverChange?.(true, e.currentTarget.getBoundingClientRect());
      }}
      onMouseLeave={() => onHoverChange?.(false, null)}
    >
      <div
        className="product-card-inner"
        onClick={handleOpenDetails}
        role="button"
        tabIndex={0}
        aria-label={`${product.name}. Click to view product details.`}
        aria-pressed={isFlipped}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenDetails();
          }
        }}
      >
        {/* FRONT FACE */}
        <div className="product-face product-face-front">
          <div className="product-card-rim" aria-hidden="true" />

          {/* Outside Light Halo + Floating 3D Jewelry */}
          <div className="product-3d-stage">
            <span className="product-outer-light" aria-hidden="true" />
            <span className="product-3d-pedestal" aria-hidden="true" />
            <img
              src={cardImage}
              alt={product.name}
              loading="lazy"
              className={`product-3d-img ${product.isNew3D ? 'is-pure-3d' : ''}`}
            />
          </div>

          <div className="product-front-body">
            <div className="product-meta-row">
              <span className="product-purity-pill">{product.metal}</span>
              {product.isNew3D && (
                <span className="product-3d-badge">
                  <Sparkles size={11} strokeWidth={1.6} />
                  <span>3D</span>
                </span>
              )}
            </div>

            <h3 className="product-title">{product.name}</h3>
            <p className="product-tagline">{product.tagline}</p>

            <div className="product-front-footer">
              <div className="product-price-wrap">
                <span className="product-price-label">Est. Value</span>
                <span className="product-price">{formatINR(product.price)}</span>
              </div>

              <button
                type="button"
                className="product-flip-hint"
                aria-label={`Flip ${product.name} to view specifications`}
                onClick={handleToggleFlip}
              >
                <RotateCw size={13} strokeWidth={1.5} />
                <span>3D Specs</span>
              </button>
            </div>
          </div>
        </div>

        {/* BACK FACE */}
        <div className="product-face product-face-back">
          <div className="product-back-header">
            <div>
              <span className="product-sku">{product.sku}</span>
              <h3 className="product-back-title">{product.name}</h3>
            </div>
            <button
              type="button"
              className={`product-wishlist-btn ${isWishlisted ? 'is-active' : ''}`}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={handleWishlist}
            >
              <Heart
                size={16}
                strokeWidth={1.5}
                fill={isWishlisted ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          <div className="product-specs-grid">
            <div className="spec-item">
              <span className="spec-label">Carat</span>
              <span className="spec-value">{product.carat}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Clarity</span>
              <span className="spec-value">{product.clarity}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Cut Grade</span>
              <span className="spec-value">{product.cut}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Gross Wt.</span>
              <span className="spec-value">{product.weight}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Primary Stone</span>
              <span className="spec-value">{product.gemstone}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Occasion</span>
              <span className="spec-value">{product.occasion}</span>
            </div>
          </div>

          <div className="product-back-footer">
            <div className="product-back-price-row">
              <span className="product-price-label">BIS Hallmarked · IGI</span>
              <span className="product-price">{formatINR(product.price)}</span>
            </div>

            <div className="product-back-actions">
              <button
                type="button"
                className={`product-bag-btn ${addedFeedback ? 'is-added' : ''}`}
                onClick={handleAdd}
              >
                <ShoppingBag size={14} strokeWidth={1.5} />
                <span>{addedFeedback ? 'Added to Bag' : 'Add to Bag'}</span>
              </button>
              <button
                type="button"
                className="product-flip-back-btn"
                aria-label="Flip back to 3D view"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
              >
                <RotateCw size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;

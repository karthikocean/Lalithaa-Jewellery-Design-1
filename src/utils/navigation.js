/**
 * Lightweight hash-based router helpers so Home sections (#about, #collections)
 * and the Products page (#/products?category=rings) coexist cleanly.
 */

export function parseRouteFromHash(hash = window.location.hash) {
  if (hash.startsWith('#/showrooms/')) {
    const branchId = decodeURIComponent(
      hash.slice('#/showrooms/'.length).split('?')[0]
    ).replace(/\/+$/, '');
    if (branchId) {
      return {
        page: 'showroom-tour',
        showroomId: branchId,
      };
    }
  }

  if (hash === '#/showrooms' || hash.startsWith('#/showrooms?')) {
    return {
      page: 'showrooms-list',
    };
  }

  if (!hash && window.location.pathname.startsWith('/showrooms/')) {
    const branchId = decodeURIComponent(
      window.location.pathname.slice('/showrooms/'.length).split('/')[0]
    );
    if (branchId) {
      return {
        page: 'showroom-tour',
        showroomId: branchId,
      };
    }
  }

  if (!hash && window.location.pathname === '/showrooms') {
    return {
      page: 'showrooms-list',
    };
  }

  if (hash.startsWith('#/product/')) {
    const productId = decodeURIComponent(hash.slice('#/product/'.length).split('?')[0]);
    return {
      page: 'product-detail',
      productId,
    };
  }

  if (hash.startsWith('#/products')) {
    const queryIndex = hash.indexOf('?');
    const params = new URLSearchParams(
      queryIndex !== -1 ? hash.slice(queryIndex + 1) : ''
    );
    const rawCat = (params.get('category') || 'all').toLowerCase();
    const normalizedCat = rawCat === 'bracelets' ? 'bangles' : rawCat;
    return {
      page: 'products',
      category: normalizedCat,
    };
  }

  return {
    page: 'home',
    sectionHash: hash && !hash.startsWith('#/') ? hash : '',
  };
}

export function navigateToProductDetail(productId) {
  if (!productId) return;
  window.location.hash = `#/product/${encodeURIComponent(productId)}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function navigateToProducts(category = 'all') {
  const normalized = (category || 'all').toLowerCase();
  const cat = normalized === 'bracelets' ? 'bangles' : normalized;
  const nextHash =
    cat && cat !== 'all' ? `#/products?category=${encodeURIComponent(cat)}` : '#/products';
  window.location.hash = nextHash;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function navigateToShowrooms() {
  window.location.hash = '#/showrooms';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function navigateToShowroomTour(branchId = 'chennai-flagship') {
  window.location.hash = `#/showrooms/${encodeURIComponent(branchId)}`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function navigateToHomeSection(sectionHash = '#home') {
  const target = sectionHash || '#home';
  const current = parseRouteFromHash(window.location.hash);

  if (
    current.page === 'products' ||
    current.page === 'product-detail' ||
    current.page === 'showrooms-list' ||
    current.page === 'showroom-tour'
  ) {
    window.location.hash = target;
    setTimeout(() => {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 80);
    return;
  }

  const el = document.querySelector(target);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}

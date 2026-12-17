import { useEffect, useState } from 'react';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import StoreLocatorPage from './pages/StoreLocatorPage';
import ShowroomPage from './pages/ShowroomPage';
import { parseRouteFromHash } from './utils/navigation';

function App() {
  const [route, setRoute] = useState(() => parseRouteFromHash());

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (route.page === 'showroom-tour') {
    return <ShowroomPage showroomId={route.showroomId} />;
  }

  if (route.page === 'showrooms-list') {
    return <StoreLocatorPage />;
  }

  if (route.page === 'product-detail') {
    return <ProductDetail productId={route.productId} />;
  }

  if (route.page === 'products') {
    return <Products initialCategory={route.category} />;
  }

  return <Home />;
}

export default App;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingBottomNav } from './components/FloatingBottomNav';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { StoreProvider, useStore } from './context/StoreContext';
import { AccountPage, OrdersPage } from './pages/AccountAndOrdersPages';
import { AdminPage } from './pages/AdminPage';
import { CartPage, CheckoutPage, WishlistPage } from './pages/CartAndCheckoutPages';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage, PolicyPage } from './pages/InfoPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function StorefrontRouter() {
  const { route } = useStore();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <ShopPage filter={route.filter} categorySlug={route.categorySlug} mode="shop" />;
      case 'categories':
        return <ShopPage mode="categories" />;
      case 'search':
        return <ShopPage initialQuery={route.query || ''} mode="search" />;
      case 'product':
        return <ProductDetailPage slug={route.slug} />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'account':
        return <AccountPage />;
      case 'orders':
        return <OrdersPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'policy':
        return <PolicyPage type={route.type} />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col reet-cream-canvas text-[#0F1D13]">
      <Header />
      <div className="flex-1">{renderPage()}</div>
      <Footer />
      <FloatingBottomNav />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}

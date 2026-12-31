import { Heart, Home, LayoutGrid, ShoppingBag, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function FloatingBottomNav() {
  const { route, navigate, cartCount, wishlist } = useStore();

  const handleOffersClick = () => {
    const scrollToOffers = () => {
      const target = document.getElementById('offers-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (route.page === 'home') {
      scrollToOffers();
    } else {
      navigate({ page: 'home' });
      window.setTimeout(scrollToOffers, 220);
    }
  };

  const isHomeActive = route.page === 'home';
  const isShopActive =
    route.page === 'shop' || route.page === 'categories' || route.page === 'search';
  const isCartActive = route.page === 'cart' || route.page === 'checkout';
  const isWishlistActive = route.page === 'wishlist';

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: isHomeActive,
      badge: 0,
      onClick: () => navigate({ page: 'home' }),
    },
    {
      id: 'all-products',
      label: 'All Products',
      icon: LayoutGrid,
      active: isShopActive,
      badge: 0,
      onClick: () => navigate({ page: 'shop', filter: 'all' }),
    },
    {
      id: 'cart',
      label: 'Add to Cart',
      icon: ShoppingBag,
      active: isCartActive,
      badge: cartCount,
      onClick: () => navigate({ page: 'cart' }),
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: Heart,
      active: isWishlistActive,
      badge: wishlist.length,
      onClick: () => navigate({ page: 'wishlist' }),
    },
    {
      id: 'offers',
      label: 'Offers',
      icon: Tag,
      active: false,
      badge: 0,
      onClick: handleOffersClick,
    },
  ];

  // Positioned cleanly ABOVE any platform-generated "Powered by ..." bottom badge
  // with a clear visible gap and full safe-area-inset support.
  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 px-2 sm:px-4 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-[680px] w-full mx-auto reet-peach-nav rounded-2xl sm:rounded-full px-1 sm:px-3 py-1.5 sm:py-2 grid grid-cols-5 items-center gap-0.5 sm:gap-1">
        {navItems.map(({ id, label, icon: Icon, active, badge, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-current={active ? 'page' : undefined}
            className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 sm:gap-1 py-1.5 px-0.5 sm:px-1 rounded-xl sm:rounded-full transition-all duration-200 cursor-pointer ${
              active
                ? 'bg-gradient-to-b from-[#69242C] to-[#4D171E] text-[#FAF6EF] shadow-md'
                : 'text-[#18070A] hover:bg-[#5B1E25]/12'
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              <Icon className="w-[16px] h-[16px] sm:w-[19px] sm:h-[19px]" strokeWidth={active ? 2.15 : 1.95} />
              {badge > 0 && (
                <span
                  className={`absolute -top-1.5 -right-2 min-w-[14px] h-[14px] sm:min-w-[16px] sm:h-[16px] px-0.5 rounded-full text-[9px] sm:text-[9.5px] font-bold flex items-center justify-center tabular-nums leading-none shadow-sm ${
                    active
                      ? 'bg-[#FAF6EF] text-[#5B1E25]'
                      : 'bg-[#5B1E25] text-[#FAF6EF]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </span>
            <span className="text-[8.5px] min-[400px]:text-[9.5px] sm:text-[10.5px] font-bold tracking-normal leading-[1.15] text-center whitespace-nowrap max-w-full">
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

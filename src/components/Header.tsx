import { useState, type FormEvent } from 'react';
import {
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { ANNOUNCEMENT_MESSAGES, BRAND_ASSETS, BRAND_CONTACT } from '../data/initialCatalog';
import { useStore } from '../context/StoreContext';

export function Header() {
  const {
    navigate,
    categories,
    settings,
    cartCount,
    wishlist,
    user,
    isAdmin,
    searchOpen,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
  } = useStore();
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate({ page: 'search', query: searchInput.trim() });
  };

  // Duplicate messages cleanly inside two identical halves for seamless infinite left-to-right marquee
  const repeatedMessages = [...ANNOUNCEMENT_MESSAGES, ...ANNOUNCEMENT_MESSAGES];

  return (
    <>
      <div className="sticky top-0 z-40 w-full">
        {/* PART 3: Thin Dusty Rose Continuous Left-to-Right Announcement Strip */}
        <div
          className="w-full h-8 sm:h-9 bg-gradient-to-b from-[#C79395] via-[#B88082] to-[#AD7476] border-b border-[#4A3032]/35 shadow-[inset_0_1px_0_rgba(255,244,240,0.5)] overflow-hidden flex items-center select-none"
          aria-label="Store announcements"
        >
          <div className="animate-marquee-ltr flex items-center">
            {[0, 1].map((half) => (
              <div
                key={half}
                className="flex items-center shrink-0"
                aria-hidden={half === 1 ? true : undefined}
              >
                {repeatedMessages.map((msg, i) => (
                  <span
                    key={`${half}-${i}`}
                    className="inline-flex items-center text-[13px] sm:text-[14.5px] font-semibold tracking-[0.06em] text-[#14070A] px-6 sm:px-9 whitespace-nowrap"
                  >
                    {msg}
                    <span
                      className="ml-6 sm:ml-9 text-[#5B1E25]/60 text-[9px]"
                      aria-hidden="true"
                    >
                      ◆
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* PART 4: Main Navigation Bar — Official circular crest logo + exact 'Reet Riwaz' brand name */}
        <header className="w-full h-[76px] sm:h-[88px] reet-sage-header">
          <div className="max-w-7xl mx-auto h-full px-2.5 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-3">
            {/* Left group: 1. Hamburger icon, 2. Larger HD Circular Original Logo Crest, 3. Reet Riwaz Brand Name */}
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 pr-1">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                className="w-9 h-9 sm:w-10 sm:h-10 -ml-0.5 rounded-lg flex items-center justify-center text-[#0F1D13] hover:bg-[#0F1D13]/10 transition-colors shrink-0 cursor-pointer"
              >
                <Menu className="w-6 h-6" strokeWidth={2} />
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                className="flex items-center gap-2 sm:gap-3 min-w-0 max-w-full cursor-pointer group"
                aria-label={`${BRAND_CONTACT.brandName} Home`}
              >
                <span className="w-[55px] h-[55px] sm:w-16 sm:h-16 shrink-0 aspect-square rounded-full overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#FAF6EE] to-[#EFE7D8] ring-2 ring-[#1A2D1F]/35 shadow-[inset_0_1px_0_#FFFFFF,0_4px_12px_-4px_rgba(12,26,16,0.45)] flex items-center justify-center p-0.5 transition-transform duration-300 group-hover:scale-[1.04]">
                  <img
                    src={settings.brandLogoUrl || BRAND_ASSETS.logoCrestUrl}
                    alt={`${BRAND_CONTACT.brandName} Official Logo`}
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </span>
                <span className="font-serif-luxury text-[1.12rem] min-[400px]:text-[1.22rem] sm:text-[1.72rem] font-bold tracking-[0.015em] text-[#0E1A11] group-hover:text-[#43141A] transition-colors whitespace-nowrap leading-none truncate">
                  {BRAND_CONTACT.brandName}
                </span>
              </button>
            </div>

            {/* Right group: 4. Search icon, 5. Wishlist heart icon, 6. Shopping cart icon */}
            <div className="flex items-center gap-0 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                aria-label="Search products"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-[#0F1D13] hover:bg-[#0F1D13]/10 hover:text-[#43141A] transition-colors cursor-pointer"
              >
                {searchOpen ? (
                  <X className="w-[20px] h-[20px]" strokeWidth={2} />
                ) : (
                  <Search className="w-[20px] h-[20px]" strokeWidth={2} />
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'wishlist' })}
                aria-label="Open wishlist"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-[#0F1D13] hover:bg-[#0F1D13]/10 hover:text-[#43141A] transition-colors cursor-pointer"
              >
                <Heart className="w-[20px] h-[20px]" strokeWidth={2} />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#8E4A4D] text-[#FAF6EF] text-[10.5px] font-bold flex items-center justify-center tabular-nums leading-none shadow-sm">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate({ page: 'cart' })}
                aria-label="Open shopping cart"
                className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-[#0F1D13] hover:bg-[#0F1D13]/10 hover:text-[#43141A] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[20px] h-[20px]" strokeWidth={2} />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5B1E25] text-[#FAF6EF] text-[10.5px] font-bold flex items-center justify-center tabular-nums leading-none shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="w-full bg-[#6E8672]/95 backdrop-blur-md border-b border-[#475B4B] shadow-md">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-2.5"
            >
              <Search className="w-4 h-4 text-[#14070A] shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search sarees by Product Code (e.g. PRODUCT-001), name, or details..."
                className="flex-1 bg-[#FAF6EF] border border-[#475B4B]/60 rounded-lg px-3.5 py-2 text-sm text-[#0F1D13] placeholder:text-[#4D5E51] focus:outline-none focus:border-[#5B1E25]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#5B1E25] text-[#FAF6EF] text-xs font-semibold tracking-wide hover:bg-[#43141A] transition-colors whitespace-nowrap cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Slide-out Hamburger Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1A0A0D]/55 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative w-[84vw] max-w-sm h-full reet-cream-canvas border-r border-[#475B4B]/60 shadow-2xl flex flex-col overflow-hidden"
            aria-label="Main navigation"
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 reet-sage-header flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-[50px] h-[50px] shrink-0 aspect-square rounded-full overflow-hidden bg-gradient-to-br from-[#FFFFFF] to-[#F2EADE] ring-2 ring-[#1A2D1F]/30 shadow-sm flex items-center justify-center p-0.5">
                  <img
                    src={settings.brandLogoUrl || BRAND_ASSETS.logoCrestUrl}
                    alt={`${BRAND_CONTACT.brandName} Logo`}
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </span>
                <span className="font-serif-luxury text-xl font-bold tracking-[0.02em] text-[#0E1A11]">
                  {BRAND_CONTACT.brandName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0F1D13] hover:bg-[#0F1D13]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Nav List */}
            <nav className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#16291A] mb-2.5">
                  Shop
                </p>
                <ul className="space-y-1">
                  {[
                    { label: 'Home', action: () => navigate({ page: 'home' }) },
                    { label: 'Shop All', action: () => navigate({ page: 'shop', filter: 'all' }) },
                    { label: 'New Arrivals', action: () => navigate({ page: 'shop', filter: 'new-arrivals' }) },
                    { label: 'Best Sellers', action: () => navigate({ page: 'shop', filter: 'best-sellers' }) },
                    { label: 'All Categories', action: () => navigate({ page: 'categories' }) },
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full py-2 px-2 rounded-lg flex items-center justify-between text-left text-sm font-semibold text-[#0F1D13] hover:bg-[#FAF6EF]/30 transition-colors cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-4 h-4 text-[#0F1D13]/70" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dynamic Available Categories Only */}
              {categories.length > 0 && (
                <div className="border-t border-[#1A2D1F]/25 pt-5">
                  <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#16291A] mb-2.5">
                    Saree Collections
                  </p>
                  <ul className="space-y-1">
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                          className="w-full py-2 px-2 rounded-lg flex items-center justify-between text-left text-sm font-medium text-[#0F1D13] hover:bg-[#FAF6EF]/30 transition-colors cursor-pointer"
                        >
                          <span>{cat.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#0F1D13]/65" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-[#1A2D1F]/25 pt-5">
                <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#16291A] mb-2.5">
                  Your Account
                </p>
                <ul className="space-y-1">
                  {[
                    { label: 'My Account', action: () => navigate({ page: 'account' }) },
                    { label: 'My Orders', action: () => navigate({ page: 'orders' }) },
                    { label: 'My Wishlist', action: () => navigate({ page: 'wishlist' }) },
                    { label: 'My Cart', action: () => navigate({ page: 'cart' }) },
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full py-2 px-2 rounded-lg flex items-center justify-between text-left text-sm font-medium text-[#0F1D13] hover:bg-[#FAF6EF]/30 transition-colors cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#0F1D13]/65" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#1A2D1F]/25 pt-5">
                <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#16291A] mb-2.5">
                  Boutique &amp; Policies
                </p>
                <ul className="space-y-1">
                  {[
                    { label: 'About Us', action: () => navigate({ page: 'about' }) },
                    { label: 'Contact Us', action: () => navigate({ page: 'contact' }) },
                    { label: 'Shipping Policy', action: () => navigate({ page: 'policy', type: 'shipping' }) },
                    { label: 'Return & Exchange Policy', action: () => navigate({ page: 'policy', type: 'returns' }) },
                    { label: 'Privacy Policy', action: () => navigate({ page: 'policy', type: 'privacy' }) },
                    { label: 'Terms & Conditions', action: () => navigate({ page: 'policy', type: 'terms' }) },
                    { label: 'FAQs', action: () => navigate({ page: 'policy', type: 'faqs' }) },
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={item.action}
                        className="w-full py-2 px-2 rounded-lg flex items-center justify-between text-left text-sm font-medium text-[#0F1D13] hover:bg-[#FAF6EF]/30 transition-colors cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#0F1D13]/65" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {isAdmin && (
                <div className="border-t border-[#1A2D1F]/25 pt-5">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'admin' })}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#5B1E25] text-[#FAF6EF] text-sm font-semibold hover:bg-[#43141A] transition-colors cursor-pointer shadow-sm"
                  >
                    Catalogue Manager
                  </button>
                </div>
              )}

              {!isAdmin && user && (
                <p className="text-xs font-medium text-[#16291A] pt-2">
                  Signed in as {user.email}
                </p>
              )}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}

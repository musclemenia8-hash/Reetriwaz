import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { ProductCard } from '../components/ProductCard';
import { getProductDisplayCode, hasConfirmedProductPrice } from '../types/store';

export function ShopPage({
  filter = 'all',
  categorySlug,
  initialQuery = '',
  mode = 'shop',
}: {
  filter?: 'all' | 'new-arrivals' | 'best-sellers';
  categorySlug?: string;
  initialQuery?: string;
  mode?: 'shop' | 'search' | 'categories';
}) {
  const { categories, products, navigate, getCategoryProductCount } = useStore();
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [visibleCount, setVisibleCount] = useState(8);

  const activeCategory = useMemo(
    () => (categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined),
    [categories, categorySlug]
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (activeCategory) {
      list = list.filter((p) => p.categoryId === activeCategory.id);
    } else if (filter === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (filter === 'best-sellers') {
      list = list.filter((p) => p.isBestSeller);
    }

    const q = (mode === 'search' ? searchTerm : '').trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          getProductDisplayCode(p).toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.designInfo.toLowerCase().includes(q) ||
          p.fabricInfo.toLowerCase().includes(q) ||
          p.specifications.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => {
        const aOk = hasConfirmedProductPrice(a);
        const bOk = hasConfirmedProductPrice(b);
        if (!aOk && !bOk) return 0;
        if (!aOk) return 1;
        if (!bOk) return -1;
        return (a.discountedPrice as number) - (b.discountedPrice as number);
      });
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => {
        const aOk = hasConfirmedProductPrice(a);
        const bOk = hasConfirmedProductPrice(b);
        if (!aOk && !bOk) return 0;
        if (!aOk) return 1;
        if (!bOk) return -1;
        return (b.discountedPrice as number) - (a.discountedPrice as number);
      });
    }
    return list;
  }, [products, activeCategory, filter, mode, searchTerm, sortBy]);

  if (mode === 'categories') {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-center mb-10">
          <h1 className="font-serif-luxury text-[2.2rem] sm:text-[3rem] leading-tight font-bold text-[#0E1A11]">
            All Categories
          </h1>
          <p className="mt-2 text-sm sm:text-[15.5px] font-medium text-[#15291B]">
            Browse every active collection in the Reet Riwaz catalogue
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {categories.map((cat) => {
            const count = getCategoryProductCount(cat.id);
            return (
              <article
                key={cat.id}
                onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate({ page: 'shop', categorySlug: cat.slug });
                  }
                }}
                className="reet-rose-card reet-rose-card-hover rounded-2xl overflow-hidden cursor-pointer group"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#D5C3AC]">
                  <BoutiqueImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    objectPosition={cat.imageUrl.toLowerCase().includes('image-01.jpg') ? 'object-top' : 'object-center'}
                    className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
                      {cat.name}
                    </h2>
                    <span className="text-xs font-medium text-[#3F2024] tabular-nums whitespace-nowrap pt-1.5">
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#381C20] leading-relaxed">
                    {cat.description}
                  </p>
                  <span className="mt-4 inline-flex px-4 py-2 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium">
                    Explore Category
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    );
  }

  const pageTitle = activeCategory
    ? activeCategory.name
    : mode === 'search'
      ? 'Search Sarees'
      : filter === 'new-arrivals'
        ? 'New Arrivals'
        : filter === 'best-sellers'
          ? 'Best Sellers'
          : 'Shop All Sarees';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="font-serif-luxury text-[2.2rem] sm:text-[3rem] leading-tight font-bold text-[#0E1A11]">
          {pageTitle}
        </h1>
        {activeCategory?.description && (
          <p className="mt-2.5 text-sm sm:text-base font-medium text-[#15291B] leading-relaxed">
            {activeCategory.description}
          </p>
        )}
      </div>

      {/* Search Input when in search mode */}
      {mode === 'search' && (
        <div className="max-w-xl mx-auto mb-8 relative">
          <Search className="w-4 h-4 text-[#5B1E25] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Product Code (e.g. PRODUCT-001), name, or details..."
            className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-xl pl-10 pr-4 py-3 text-sm text-[#261215] focus:outline-none focus:border-[#5B1E25]"
          />
        </div>
      )}

      {/* Filter & Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b border-[#CBB89D]">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              !activeCategory && filter === 'all' && mode === 'shop'
                ? 'bg-[#5B1E25] text-[#FAF4EB]'
                : 'bg-[#EFE6D5] text-[#3B1B20] border border-[#CBB89D] hover:border-[#8E4A4D]'
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate({ page: 'shop', categorySlug: cat.slug })}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeCategory?.id === cat.id
                  ? 'bg-[#5B1E25] text-[#FAF4EB]'
                  : 'bg-[#EFE6D5] text-[#3B1B20] border border-[#CBB89D] hover:border-[#8E4A4D]'
              }`}
            >
              {cat.name} ({getCategoryProductCount(cat.id)})
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label="Sort products"
          className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3 py-2 text-xs font-medium text-[#261215] self-start sm:self-auto"
        >
          <option value="default">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="reet-rose-card rounded-2xl p-10 text-center max-w-lg mx-auto">
          <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            {filter === 'best-sellers'
              ? 'No Best Sellers Designated Yet'
              : 'No Matching Products'}
          </p>
          <p className="mt-2 text-sm text-[#381C20]">
            {filter === 'best-sellers'
              ? 'Reet Riwaz only highlights Best Sellers once confirmed by real customer demand.'
              : 'Try another search term or browse all available sarees.'}
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
          >
            View All Sarees
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {filteredProducts.slice(0, visibleCount).map((prod) => (
              <ProductCard key={prod.id} product={prod} showPrice={true} />
            ))}
          </div>
          {filteredProducts.length > visibleCount && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 8)}
                className="px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-medium hover:bg-[#43141A] transition-colors cursor-pointer"
              >
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

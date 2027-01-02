import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import {
  formatINR,
  getPricingMeta,
  getProductDisplayCode,
  getProductDisplayTitle,
  hasConfirmedProductPrice,
} from '../types/store';
import { BoutiqueImage } from './BoutiqueImage';

interface ProductCardProps {
  product: Product;
  showPrice?: boolean;
}

export function ProductCard({ product, showPrice = false }: ProductCardProps) {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const wished = isWishlisted(product.id);
  const displayCode = getProductDisplayCode(product);
  const displayTitle = getProductDisplayTitle(product);
  const hasNamedTitle = Boolean(product.name && product.name.trim());
  const hasConfirmedPrice = hasConfirmedProductPrice(product);
  const pricing = getPricingMeta(product.originalPrice, product.discountedPrice);
  const isModelShot = product.mainImage.toLowerCase().includes('image-01.jpg');
  const imgPosition = isModelShot ? 'object-top' : 'object-center';

  const handleOpen = () => navigate({ page: 'product', slug: product.slug });

  const handleBuyNow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await addToCart(product.id, 1);
    navigate({ page: 'checkout' });
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await addToCart(product.id, 1);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  return (
    <article className="reet-rose-card reet-rose-card-hover rounded-2xl overflow-hidden flex flex-col h-full">
      {/* Image Frame — Original unmodified photography */}
      <div
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpen();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`View ${displayTitle}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#D5C3AC] cursor-pointer group"
      >
        <BoutiqueImage
          src={product.mainImage}
          alt={displayTitle}
          objectPosition={imgPosition}
          className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? `Remove ${displayTitle} from wishlist` : `Save ${displayTitle} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm ${
            wished
              ? 'bg-[#5B1E25] text-[#FAF4EB]'
              : 'bg-[#FAF4EB]/85 text-[#5B1E25] hover:bg-[#5B1E25] hover:text-[#FAF4EB]'
          }`}
        >
          <Heart className="w-4 h-4" fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Card Body — Never invents names, prices, or descriptions */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3.5">
        <div>
          {hasNamedTitle && (
            <p className="text-[11px] font-semibold tracking-[0.08em] text-[#4B272C] tabular-nums mb-1">
              {displayCode}
            </p>
          )}
          <h3
            onClick={handleOpen}
            className="font-serif-luxury text-[1.12rem] sm:text-[1.32rem] leading-snug font-bold text-[#1A090C] cursor-pointer hover:text-[#43141A] transition-colors line-clamp-2 tabular-nums"
          >
            {displayTitle}
          </h3>
          {product.shortDescription && (
            <p className="mt-2 text-[14px] sm:text-[15.5px] leading-relaxed font-medium text-[#2A1014] line-clamp-2">
              {product.shortDescription}
            </p>
          )}

          {showPrice && (
            <div className="mt-3 flex items-baseline gap-2 flex-wrap tabular-nums">
              {hasConfirmedPrice ? (
                <>
                  <span className="text-base sm:text-lg font-extrabold text-[#1A090C]">
                    {formatINR(pricing.discountedPrice)}
                  </span>
                  {pricing.discountAmount > 0 && (
                    <>
                      <span className="text-xs sm:text-sm font-medium line-through text-[#3D1D22]">
                        {formatINR(pricing.originalPrice)}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#43141A]">
                        {pricing.discountPercent}% off
                      </span>
                    </>
                  )}
                </>
              ) : (
                <span className="text-xs sm:text-sm font-medium text-[#3D1D22]">
                  {product.galleryImages.length} {product.galleryImages.length === 1 ? 'Photo' : 'Photos'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons — Preserves existing luxury palette; disables cart/buy when commercial info is pending */}
        {hasConfirmedPrice ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="w-full py-2.5 sm:py-3 px-2.5 rounded-lg bg-gradient-to-b from-[#995356] to-[#7F3E41] hover:from-[#864447] hover:to-[#6E3336] text-[#FAF6EF] text-[13.5px] sm:text-[14.5px] font-bold tracking-wide transition-all shadow-[inset_0_1px_0_rgba(255,238,234,0.35),0_4px_10px_-4px_rgba(26,9,12,0.4)] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!product.inStock}
              className="w-full py-2.5 sm:py-3 px-2.5 rounded-lg bg-gradient-to-b from-[#69242C] to-[#4F181F] hover:from-[#571C23] hover:to-[#3E1217] text-[#FAF6EF] text-[13.5px] sm:text-[14.5px] font-bold tracking-wide transition-all shadow-[inset_0_1px_0_rgba(255,230,224,0.28),0_4px_10px_-4px_rgba(26,9,12,0.45)] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        ) : (
          <div className="pt-1">
            <button
              type="button"
              onClick={handleOpen}
              className="w-full py-2.5 sm:py-3 px-2.5 rounded-lg bg-gradient-to-b from-[#69242C] to-[#4F181F] hover:from-[#571C23] hover:to-[#3E1217] text-[#FAF6EF] text-[13.5px] sm:text-[14.5px] font-bold tracking-wide transition-all shadow-[inset_0_1px_0_rgba(255,230,224,0.28),0_4px_10px_-4px_rgba(26,9,12,0.45)] whitespace-nowrap cursor-pointer"
            >
              View Gallery
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

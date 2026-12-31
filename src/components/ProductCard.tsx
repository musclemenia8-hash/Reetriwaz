import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { formatINR, getPricingMeta } from '../types/store';
import { BoutiqueImage } from './BoutiqueImage';

interface ProductCardProps {
  product: Product;
  showPrice?: boolean; // FALSE on homepage listing cards per Part 10/11/13!
}

export function ProductCard({ product, showPrice = false }: ProductCardProps) {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const wished = isWishlisted(product.id);
  const hasConfirmedPrice = product.discountedPrice > 0;
  const pricing = getPricingMeta(product.originalPrice, product.discountedPrice);
  const imgPosition = product.mainImage.toLowerCase().endsWith('.jpg')
    ? 'object-center'
    : 'object-top';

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

  const handleEnquire = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate({ page: 'contact' });
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  return (
    <article className="reet-rose-card reet-rose-card-hover rounded-2xl overflow-hidden flex flex-col h-full">
      {/* Image Frame */}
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
        aria-label={`View ${product.name}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#D5C3AC] cursor-pointer group"
      >
        <BoutiqueImage
          src={product.mainImage}
          alt={product.name}
          objectPosition={imgPosition}
          className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm ${
            wished
              ? 'bg-[#5B1E25] text-[#FAF4EB]'
              : 'bg-[#FAF4EB]/85 text-[#5B1E25] hover:bg-[#5B1E25] hover:text-[#FAF4EB]'
          }`}
        >
          <Heart className="w-4 h-4" fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Card Body — No prices shown on homepage listing cards */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3.5">
        <div>
          <h3
            onClick={handleOpen}
            className="font-serif-luxury text-[1.12rem] sm:text-[1.32rem] leading-snug font-bold text-[#1A090C] cursor-pointer hover:text-[#43141A] transition-colors line-clamp-2"
          >
            {product.name}
          </h3>
          <p className="mt-2 text-[14px] sm:text-[15.5px] leading-relaxed font-medium text-[#2A1014] line-clamp-2">
            {product.shortDescription}
          </p>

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
                <span className="text-sm font-semibold text-[#331419] italic">
                  Price on enquiry
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons — Dark Peach Rose & Maroon with subtle gloss sheen */}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleOpen}
              className="w-full py-2.5 sm:py-3 px-2.5 rounded-lg bg-gradient-to-b from-[#995356] to-[#7F3E41] hover:from-[#864447] hover:to-[#6E3336] text-[#FAF6EF] text-[13.5px] sm:text-[14.5px] font-bold tracking-wide transition-all shadow-[inset_0_1px_0_rgba(255,238,234,0.35),0_4px_10px_-4px_rgba(26,9,12,0.4)] whitespace-nowrap cursor-pointer"
            >
              View Details
            </button>
            <button
              type="button"
              onClick={handleEnquire}
              className="w-full py-2.5 sm:py-3 px-2.5 rounded-lg bg-gradient-to-b from-[#69242C] to-[#4F181F] hover:from-[#571C23] hover:to-[#3E1217] text-[#FAF6EF] text-[13.5px] sm:text-[14.5px] font-bold tracking-wide transition-all shadow-[inset_0_1px_0_rgba(255,230,224,0.28),0_4px_10px_-4px_rgba(26,9,12,0.45)] whitespace-nowrap cursor-pointer"
            >
              Enquire Price
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

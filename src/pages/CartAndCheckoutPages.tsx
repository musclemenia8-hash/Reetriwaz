import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { BRAND_CONTACT } from '../data/initialCatalog';
import { useStore } from '../context/StoreContext';
import type { OrderRequest } from '../types/store';
import { formatINR, getProductDisplayTitle } from '../types/store';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const { wishlist, products, navigate } = useStore();
  const savedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center mb-9">
        <h1 className="font-serif-luxury text-[2.2rem] sm:text-[3rem] leading-tight font-bold text-[#0E1A11]">
          My Wishlist
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#15291B] tabular-nums">
          {savedProducts.length} saved {savedProducts.length === 1 ? 'saree' : 'sarees'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="reet-rose-card rounded-2xl p-10 text-center max-w-md mx-auto">
          <Heart className="w-8 h-8 text-[#5B1E25] mx-auto mb-3 opacity-80" />
          <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            Your Wishlist Is Empty
          </p>
          <p className="mt-2 text-sm text-[#381C20]">
            Tap the heart icon on any saree to keep your favourites close.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className="mt-5 px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
          >
            Explore Sarees
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {savedProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} showPrice={true} />
          ))}
        </div>
      )}
    </main>
  );
}

export function CartPage() {
  const { cart, products, updateCartQuantity, removeFromCart, navigate } = useStore();

  const detailedItems = useMemo(
    () =>
      cart
        .map((entry) => {
          const product = products.find((p) => p.id === entry.productId);
          return product ? { entry, product } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, products]
  );

  const subtotal = useMemo(
    () =>
      detailedItems.reduce(
        (sum, x) => sum + (Number(x.product.discountedPrice) || 0) * x.entry.quantity,
        0
      ),
    [detailedItems]
  );

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center mb-9">
        <h1 className="font-serif-luxury text-[2.2rem] sm:text-[3rem] leading-tight font-bold text-[#0E1A11]">
          Shopping Cart
        </h1>
      </div>

      {detailedItems.length === 0 ? (
        <div className="reet-rose-card rounded-2xl p-10 text-center max-w-md mx-auto">
          <ShoppingBag className="w-8 h-8 text-[#5B1E25] mx-auto mb-3 opacity-80" />
          <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            Your Cart Is Empty
          </p>
          <p className="mt-2 text-sm text-[#381C20]">
            Discover our latest traditional sarees and add your favourites.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className="mt-5 px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {detailedItems.map(({ entry, product }) => (
              <div
                key={product.id}
                className="reet-rose-card rounded-2xl p-4 flex gap-4 items-center"
              >
                <div
                  onClick={() => navigate({ page: 'product', slug: product.slug })}
                  className="w-20 sm:w-24 aspect-[3/4] rounded-xl overflow-hidden bg-[#D5C3AC] shrink-0 cursor-pointer"
                >
                  <BoutiqueImage
                    src={product.mainImage}
                    alt={getProductDisplayTitle(product)}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h2
                    onClick={() => navigate({ page: 'product', slug: product.slug })}
                    className="font-serif-luxury text-lg sm:text-xl font-semibold text-[#261215] cursor-pointer hover:text-[#5B1E25] line-clamp-2"
                  >
                    {getProductDisplayTitle(product)}
                  </h2>
                  <p className="text-xs text-[#4B272C] mt-0.5 tabular-nums">
                    {formatINR(Number(product.discountedPrice) || 0)} each
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
                    <div className="inline-flex items-center rounded-lg bg-[#FAF4EB]/80 border border-[#5B1E25]/20">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, entry.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#5B1E25] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-[#261215] tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, entry.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#5B1E25] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm sm:text-base font-semibold text-[#261215] tabular-nums">
                        {formatINR((Number(product.discountedPrice) || 0) * entry.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${getProductDisplayTitle(product)}`}
                        className="p-1.5 text-[#5B1E25] hover:bg-[#5B1E25]/10 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5] p-6 space-y-4">
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
              Order Summary
            </h2>
            <div className="space-y-2.5 text-sm border-y border-[#CBB89D] py-4 tabular-nums">
              <div className="flex justify-between text-[#3B1B20]">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#523035]">
                <span>Pan India Shipping</span>
                <span>Confirmed on order</span>
              </div>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#261215] tabular-nums">
              <span>Estimated Total</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate({ page: 'checkout' })}
              className="w-full py-3.5 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold tracking-wide transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export function CheckoutPage() {
  const {
    cart,
    products,
    user,
    profile,
    signInWithGoogle,
    placeOrderRequest,
    navigate,
  } = useStore();

  const [customerName, setCustomerName] = useState(profile?.displayName || user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(profile?.addressLine || '');
  const [city, setCity] = useState(profile?.city || '');
  const [stateName, setStateName] = useState(profile?.state || '');
  const [pincode, setPincode] = useState(profile?.pincode || '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<OrderRequest | null>(null);

  const items = useMemo(
    () =>
      cart
        .map((c) => {
          const p = products.find((x) => x.id === c.productId);
          return p ? { product: p, qty: c.quantity } : null;
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, products]
  );

  const subtotal = items.reduce(
    (sum, x) => sum + (Number(x.product.discountedPrice) || 0) * x.qty,
    0
  );

  if (submittedOrder) {
    return (
      <main className="max-w-xl mx-auto px-5 py-16 text-center">
        <div className="reet-rose-card rounded-2xl p-8 space-y-4">
          <CheckCircle2 className="w-10 h-10 text-[#5B1E25] mx-auto" />
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215]">
            Order Request Saved
          </h1>
          <p className="text-sm font-medium text-[#3B1B20] tabular-nums">
            Reference Number: {submittedOrder.orderNumber}
          </p>
          <p className="text-xs sm:text-sm text-[#381C20] leading-relaxed">
            No online payment has been charged because the payment gateway is not connected yet. Our boutique team will contact you at{' '}
            <strong className="font-semibold">{submittedOrder.customerPhone}</strong> to confirm availability, shipping, and payment options.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'orders' })}
              className="px-5 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="px-5 py-2.5 rounded-lg bg-[#8E4A4D] text-[#FAF4EB] text-xs font-medium cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user) {
      setError('Please sign in with Google to submit your order request securely.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim() || !city.trim() || !stateName.trim() || !pincode.trim()) {
      setError('Please fill in all required shipping fields.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await placeOrderRequest({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        city,
        state: stateName,
        pincode,
        notes,
      });
      setSubmittedOrder(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit order request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 sm:pt-14 sm:pb-24">
      <div className="text-center mb-9">
        <h1 className="font-serif-luxury text-[2.2rem] sm:text-[3rem] leading-tight font-bold text-[#0E1A11]">
          Checkout
        </h1>
        <p className="mt-2 text-sm sm:text-base font-medium text-[#15291B]">
          Submit your delivery details to reserve an order request with Reet Riwaz
        </p>
      </div>

      {/* Transparent Payment Gateway Notice (Part 20) */}
      <div className="mb-8 rounded-xl border border-[#8E4A4D]/50 bg-[#EFE6D5] px-5 py-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[#5B1E25] shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-[#381C20] leading-relaxed">
          <strong className="text-[#261215]">Payment Gateway Pending Connection:</strong> Online payments are not yet enabled. Submitting this form records a <em>Pending Confirmation</em> order request — no charge occurs. Our team confirms availability and payment directly via{' '}
          <a href={BRAND_CONTACT.phoneHref} className="underline font-medium">
            {BRAND_CONTACT.phoneDisplay}
          </a>{' '}
          or{' '}
          <a href={BRAND_CONTACT.emailHref} className="underline font-medium">
            {BRAND_CONTACT.email}
          </a>.
        </div>
      </div>

      {items.length === 0 ? (
        <div className="reet-rose-card rounded-2xl p-10 text-center max-w-md mx-auto">
          <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            Your Cart Is Empty
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className="mt-5 px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
          >
            Shop Sarees
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
                Shipping Information
              </h2>
              {!user && (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="px-4 py-2 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium whitespace-nowrap cursor-pointer"
                >
                  Sign In with Google
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name *"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone Number *"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
              />
            </div>

            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />

            <textarea
              required
              rows={2}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="House / Street / Landmark Address *"
              className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City *"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
              />
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State *"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
              />
              <input
                type="text"
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="PIN Code *"
                className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
              />
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery notes or enquiries (optional)"
              className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
            />

            {error && <p className="text-xs font-medium text-[#7B1D24]">{error}</p>}

            <button
              type="submit"
              disabled={submitting || !user}
              className="w-full py-3.5 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold tracking-wide transition-colors disabled:opacity-55 cursor-pointer"
            >
              {submitting
                ? 'Saving Order Request...'
                : !user
                  ? 'Sign In Above to Submit Order Request'
                  : 'Submit Order Request (No Payment Charged)'}
            </button>
          </form>

          <aside className="lg:col-span-5 reet-rose-card rounded-2xl p-6 space-y-4">
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
              Order Summary
            </h2>
            <div className="space-y-3 divide-y divide-[#5B1E25]/15">
              {items.map(({ product, qty }) => (
                <div key={product.id} className="pt-3 first:pt-0 flex gap-3 items-center">
                  <BoutiqueImage
                    src={product.mainImage}
                    alt={getProductDisplayTitle(product)}
                    className="w-14 aspect-[3/4] rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#261215] line-clamp-1">
                      {getProductDisplayTitle(product)}
                    </p>
                    <p className="text-xs text-[#3F2024] tabular-nums">
                      Qty {qty} · {formatINR(Number(product.discountedPrice) || 0)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#261215] tabular-nums">
                    {formatINR((Number(product.discountedPrice) || 0) * qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-[#5B1E25]/20 flex justify-between text-base font-semibold text-[#261215] tabular-nums">
              <span>Order Request Total</span>
              <span>{formatINR(subtotal)}</span>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

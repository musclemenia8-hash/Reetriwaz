import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Package, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../types/store';

export function AccountPage() {
  const { user, profile, authBusy, authError, isAdmin, signInWithGoogle, logout, saveProfile, navigate } = useStore();
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
    setPhone(profile?.phone || '');
    setAddressLine(profile?.addressLine || '');
    setCity(profile?.city || '');
    setStateName(profile?.state || '');
    setPincode(profile?.pincode || '');
  }, [profile, user]);

  if (!user) {
    return (
      <main className="max-w-md mx-auto px-5 py-16 text-center">
        <div className="reet-rose-card rounded-2xl p-8 space-y-4">
          <User className="w-9 h-9 text-[#5B1E25] mx-auto" />
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215]">
            My Account
          </h1>
          <p className="text-sm text-[#381C20] leading-relaxed">
            Sign in with Google to save your shipping address, sync your wishlist &amp; cart across devices, and track order requests.
          </p>
          {authError && (
            <div
              role="alert"
              className="rounded-xl border border-[#7B1D24]/45 bg-[#FAF4EB] p-3 text-left text-xs leading-relaxed text-[#7B1D24] break-words"
            >
              {authError}
            </div>
          )}
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signInWithGoogle()}
            className="w-full py-3 rounded-lg bg-[#5B1E25] hover:bg-[#43141A] text-[#FAF4EB] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {authBusy ? 'Connecting to Google…' : 'Continue with Google'}
          </button>
        </div>
      </main>
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile({
        displayName,
        email: user.email || '',
        phone,
        addressLine,
        city,
        state: stateName,
        pincode,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#0E1A11]">
            My Account
          </h1>
          <p className="text-sm font-medium text-[#15291B]">{user.email}</p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className="px-4 py-2 rounded-lg bg-[#8E4A4D] text-[#FAF4EB] text-xs font-medium hover:bg-[#5B1E25] transition-colors cursor-pointer"
            >
              Catalogue Manager
            </button>
          )}
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#8E4A4D] text-[#5B1E25] text-xs font-medium hover:bg-[#5B1E25] hover:text-[#FAF4EB] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 sm:p-8 space-y-4"
      >
        <h2 className="font-serif-luxury text-2xl font-semibold text-[#261215]">
          Saved Shipping Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Full Name"
            className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />
        </div>
        <textarea
          rows={2}
          value={addressLine}
          onChange={(e) => setAddressLine(e.target.value)}
          placeholder="Street Address"
          className="w-full bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />
          <input
            type="text"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            placeholder="State"
            className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />
          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="PIN Code"
            className="bg-[#FAF4EB] border border-[#B7A489] rounded-lg px-3.5 py-2.5 text-sm text-[#261215]"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-semibold tracking-wide hover:bg-[#43141A] transition-colors cursor-pointer"
        >
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </main>
  );
}

export function OrdersPage() {
  const { user, orders, signInWithGoogle, cancelOrder, navigate } = useStore();

  if (!user) {
    return (
      <main className="max-w-md mx-auto px-5 py-16 text-center">
        <div className="reet-rose-card rounded-2xl p-8 space-y-4">
          <Package className="w-9 h-9 text-[#5B1E25] mx-auto" />
          <h1 className="font-serif-luxury text-3xl font-semibold text-[#261215]">
            My Orders
          </h1>
          <p className="text-sm text-[#381C20]">
            Sign in to view your submitted order requests and confirmation status.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full py-3 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-sm font-semibold cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center mb-9">
        <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#0E1A11]">
          My Orders
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="reet-rose-card rounded-2xl p-10 text-center max-w-md mx-auto">
          <p className="font-serif-luxury text-2xl font-semibold text-[#261215]">
            No Order Requests Yet
          </p>
          <p className="mt-2 text-sm text-[#381C20]">
            Any order requests you submit at checkout will appear here.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', filter: 'all' })}
            className="mt-5 px-6 py-2.5 rounded-lg bg-[#5B1E25] text-[#FAF4EB] text-xs font-medium cursor-pointer"
          >
            Browse Sarees
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#CBB89D] pb-3">
                <div>
                  <p className="font-serif-luxury text-xl font-semibold text-[#261215] tabular-nums">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-[#654549] mt-0.5 capitalize">
                    Status: {order.status.replace(/_/g, ' ')} · Payment:{' '}
                    {order.paymentStatus.replace(/_/g, ' ')}
                  </p>
                </div>
                <p className="text-base font-semibold text-[#261215] tabular-nums">
                  {formatINR(order.totalAmount)}
                </p>
              </div>
              <ul className="space-y-2 text-sm text-[#3B1B20]">
                {order.items.map((item, i) => (
                  <li key={`${order.id}-${i}`} className="flex justify-between gap-3">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="tabular-nums">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              {order.status === 'pending_confirmation' && (
                <button
                  type="button"
                  onClick={() => cancelOrder(order.id)}
                  className="text-xs font-medium text-[#7B1D24] hover:underline cursor-pointer"
                >
                  Cancel Request
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

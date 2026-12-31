import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_ASSETS, BRAND_CONTACT } from '../data/initialCatalog';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { navigate, isAdmin } = useStore();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-[#3A161C] text-[#F4E9DC] border-t border-[#6A353D] pb-44 sm:pb-48">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <span className="w-[74px] h-[74px] shrink-0 aspect-square rounded-full overflow-hidden bg-gradient-to-br from-[#FFFFFF] via-[#FAF6EE] to-[#EFE7D8] ring-2 ring-[#D9A7A7]/65 flex items-center justify-center p-1 shadow-[inset_0_1px_0_#FFFFFF,0_6px_18px_-6px_rgba(0,0,0,0.45)]">
                <img
                  src={BRAND_ASSETS.logoFullUrl}
                  alt={`${BRAND_CONTACT.brandName} Logo`}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </span>
              <h2 className="font-serif-luxury text-3xl font-semibold tracking-[0.03em] text-[#FAF4EB]">
                {BRAND_CONTACT.brandName}
              </h2>
            </div>
            <p className="text-[15px] text-[#E6D3CE] leading-relaxed max-w-xs">
              Premium Indian traditional women&apos;s wear and thoughtfully curated sarees, dispatched with care across India.
            </p>
          </div>

          {/* Shop & Boutique Links */}
          <div>
            <h3 className="font-serif-luxury text-lg font-semibold text-[#FAF4EB] mb-4 tracking-wide">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5D3CE]">
              {[
                { label: 'Home', action: () => navigate({ page: 'home' }) },
                { label: 'Shop All', action: () => navigate({ page: 'shop', filter: 'all' }) },
                { label: 'New Arrivals', action: () => navigate({ page: 'shop', filter: 'new-arrivals' }) },
                { label: 'Best Sellers', action: () => navigate({ page: 'shop', filter: 'best-sellers' }) },
                { label: 'About Us', action: () => navigate({ page: 'about' }) },
                { label: 'Contact Us', action: () => navigate({ page: 'contact' }) },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={link.action}
                    className="hover:text-[#D9A7A7] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div>
            <h3 className="font-serif-luxury text-lg font-semibold text-[#FAF4EB] mb-4 tracking-wide">
              Policies &amp; Help
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E5D3CE]">
              {[
                { label: 'Shipping Policy', action: () => navigate({ page: 'policy', type: 'shipping' }) },
                { label: 'Return & Exchange Policy', action: () => navigate({ page: 'policy', type: 'returns' }) },
                { label: 'Privacy Policy', action: () => navigate({ page: 'policy', type: 'privacy' }) },
                { label: 'Terms & Conditions', action: () => navigate({ page: 'policy', type: 'terms' }) },
                { label: 'FAQs', action: () => navigate({ page: 'policy', type: 'faqs' }) },
                ...(isAdmin
                  ? [{ label: 'Catalogue Manager', action: () => navigate({ page: 'admin' }) }]
                  : []),
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={link.action}
                    className="hover:text-[#D9A7A7] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Verified Socials */}
          <div>
            <h3 className="font-serif-luxury text-lg font-semibold text-[#FAF4EB] mb-4 tracking-wide">
              Contact Boutique
            </h3>
            <div className="space-y-3 text-sm text-[#E5D3CE]">
              <a
                href={BRAND_CONTACT.phoneHref}
                className="flex items-start gap-2.5 hover:text-[#D9A7A7] transition-colors"
              >
                <Phone className="w-4 h-4 mt-0.5 shrink-0 text-[#D9A7A7]" />
                <span className="tabular-nums">{BRAND_CONTACT.phoneDisplay}</span>
              </a>
              <a
                href={BRAND_CONTACT.emailHref}
                className="flex items-start gap-2.5 hover:text-[#D9A7A7] transition-colors break-all"
              >
                <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[#D9A7A7]" />
                <span>{BRAND_CONTACT.email}</span>
              </a>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#D9A7A7]" />
                <span className="leading-relaxed">{BRAND_CONTACT.address}</span>
              </div>

              <div className="pt-2 space-y-2">
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-[#D9A7A7] transition-colors"
                >
                  <Instagram className="w-4 h-4 shrink-0 text-[#D9A7A7]" />
                  <span>Instagram: {BRAND_CONTACT.instagramHandle}</span>
                </a>
                {BRAND_CONTACT.facebookUrl ? (
                  <a
                    href={BRAND_CONTACT.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 hover:text-[#D9A7A7] transition-colors"
                  >
                    <Facebook className="w-4 h-4 shrink-0 text-[#D9A7A7]" />
                    <span>Facebook: {BRAND_CONTACT.facebookHandle}</span>
                  </a>
                ) : (
                  <div className="flex items-center gap-2.5 text-[#D2B9B4]">
                    <Facebook className="w-4 h-4 shrink-0 text-[#D9A7A7]/80" />
                    <span>Facebook: {BRAND_CONTACT.facebookHandle}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#5C2931] flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#D6BCB7]">
          <p>© {currentYear} {BRAND_CONTACT.brandName}. All rights reserved.</p>
          <p>Kasganj, Uttar Pradesh · Pan India Delivery</p>
        </div>
      </div>
    </footer>
  );
}

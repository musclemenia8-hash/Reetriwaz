import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { BRAND_CONTACT } from '../data/initialCatalog';

export function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-5 py-12 sm:py-16 space-y-8">
      <div className="text-center">
        <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#0E1A11]">
          About Reet Riwaz
        </h1>
        <p className="mt-3 font-serif-luxury italic text-xl font-medium text-[#1A090C]">
          Timeless Indian traditional women&apos;s wear &amp; curated sarees
        </p>
      </div>

      <div className="reet-rose-card rounded-2xl p-7 sm:p-10 space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#2C1418]">
        <p>
          Based on Soron Gate Main Market Road in Kasganj, Uttar Pradesh, REET RIWAZ is a traditional women&apos;s apparel and textile boutique dedicated to poised, enduring Indian fashion.
        </p>
        <p>
          Our curated saree collections bring together classic Indian motifs, dignified colour stories, and dependable quality — delivered across India with attentive service from enquiry to dispatch.
        </p>
      </div>
    </main>
  );
}

export function ContactPage() {
  return (
    <main className="max-w-4xl mx-auto px-5 py-12 sm:py-16 space-y-9">
      <div className="text-center">
        <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#0E1A11]">
          Contact Us
        </h1>
        <p className="mt-2 text-sm font-medium text-[#15291B]">
          Reach our Kasganj boutique directly for product enquiries, fabric details, and Pan India shipping.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <a
          href={BRAND_CONTACT.phoneHref}
          className="reet-rose-card reet-rose-card-hover rounded-2xl p-6 flex items-start gap-4"
        >
          <Phone className="w-5 h-5 text-[#5B1E25] mt-0.5 shrink-0" />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#261215]">Phone</p>
            <p className="text-sm text-[#381C20] mt-1 tabular-nums">{BRAND_CONTACT.phoneDisplay}</p>
          </div>
        </a>

        <a
          href={BRAND_CONTACT.emailHref}
          className="reet-rose-card reet-rose-card-hover rounded-2xl p-6 flex items-start gap-4"
        >
          <Mail className="w-5 h-5 text-[#5B1E25] mt-0.5 shrink-0" />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#261215]">Email</p>
            <p className="text-sm text-[#381C20] mt-1 break-all">{BRAND_CONTACT.email}</p>
          </div>
        </a>

        <div className="reet-rose-card rounded-2xl p-6 flex items-start gap-4 md:col-span-2">
          <MapPin className="w-5 h-5 text-[#5B1E25] mt-0.5 shrink-0" />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#261215]">Boutique Address</p>
            <p className="text-sm text-[#381C20] mt-1 leading-relaxed">{BRAND_CONTACT.address}</p>
          </div>
        </div>

        <a
          href={BRAND_CONTACT.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="reet-rose-card reet-rose-card-hover rounded-2xl p-6 flex items-start gap-4"
        >
          <Instagram className="w-5 h-5 text-[#5B1E25] mt-0.5 shrink-0" />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#261215]">Instagram</p>
            <p className="text-sm text-[#381C20] mt-1">{BRAND_CONTACT.instagramHandle}</p>
          </div>
        </a>

        <div className="reet-rose-card rounded-2xl p-6 flex items-start gap-4">
          <Facebook className="w-5 h-5 text-[#5B1E25] mt-0.5 shrink-0" />
          <div>
            <p className="font-serif-luxury text-xl font-semibold text-[#261215]">Facebook</p>
            <p className="text-sm text-[#381C20] mt-1">{BRAND_CONTACT.facebookHandle}</p>
          </div>
        </div>
      </div>
    </main>
  );
}

const POLICY_CONTENT: Record<
  'shipping' | 'returns' | 'privacy' | 'terms' | 'faqs',
  { title: string; sections: Array<{ heading: string; body: string }> }
> = {
  shipping: {
    title: 'Shipping Policy',
    sections: [
      {
        heading: 'Pan India Delivery',
        body: 'REET RIWAZ ships traditional women’s wear and sarees across India from our boutique in Kasganj, Uttar Pradesh.',
      },
      {
        heading: 'Order Confirmation & Dispatch',
        body: 'Every order request is verified by our team before dispatch. Shipping charges, courier timelines, and tracking details are confirmed directly via phone or email.',
      },
    ],
  },
  returns: {
    title: 'Return & Exchange Policy',
    sections: [
      {
        heading: 'Eligibility',
        body: 'If you receive a damaged or incorrect piece, please contact REET RIWAZ at +91 94122 82522 or manishtradersksj@gmail.com promptly with photographs and your order reference number.',
      },
      {
        heading: 'Inspection & Resolution',
        body: 'Items must remain unused, unwashed, and in original condition for any approved exchange or return assistance.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Customer Data Protection',
        body: 'Contact details, shipping addresses, and order requests provided by signed-in customers are stored privately and used strictly to fulfil orders and respond to boutique enquiries.',
      },
      {
        heading: 'No Unauthorized Sharing',
        body: 'REET RIWAZ does not sell personal customer information to third parties.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Product Representation',
        body: 'All saree photographs are authentic product images. Slight natural colour variation may occur across different screen calibrations.',
      },
      {
        heading: 'Pricing & Orders',
        body: 'Individual selling prices are displayed on each product detail page and are subject to boutique confirmation prior to dispatch while the online payment gateway is pending integration.',
      },
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    sections: [
      {
        heading: 'Why are prices shown on product pages instead of homepage cards?',
        body: 'Our homepage showcases the visual beauty of each drape cleanly. Tap any product to view full photographs, original and discounted pricing, savings percentage, and details.',
      },
      {
        heading: 'How do I complete payment for my order request?',
        body: 'Online payment gateway processing is not connected yet. Submitting an order request reserves your enquiry without charging you; our team confirms payment and dispatch directly.',
      },
      {
        heading: 'How can I ask about fabric or blouse details?',
        body: 'Call +91 94122 82522 or email manishtradersksj@gmail.com with the product SKU listed on the product detail page.',
      },
    ],
  },
};

export function PolicyPage({ type }: { type: 'shipping' | 'returns' | 'privacy' | 'terms' | 'faqs' }) {
  const data = POLICY_CONTENT[type];
  return (
    <main className="max-w-3xl mx-auto px-5 py-12 sm:py-16">
      <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#0E1A11] text-center mb-9">
        {data.title}
      </h1>
      <div className="rounded-2xl border border-[#C89797]/75 bg-[#EFE6D5]/90 p-6 sm:p-9 space-y-6">
        {data.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-serif-luxury text-xl sm:text-2xl font-semibold text-[#261215] mb-1.5">
              {sec.heading}
            </h2>
            <p className="text-sm text-[#3F2024] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}

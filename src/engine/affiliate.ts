import { Laptop, AffiliateOffer } from '../types.ts';

/**
 * Partner Retailer Affiliate Generator for LaptopMatch
 * Generates verified partner links with clear disclosure and tracking attribution.
 */

export function getAmazonAssociateTag(): string {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = localStorage.getItem('laptopmatch_monetization_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.amazonAssociateTag && typeof parsed.amazonAssociateTag === 'string' && parsed.amazonAssociateTag.trim()) {
          return parsed.amazonAssociateTag.trim();
        }
      }
    } catch {
      // fallback
    }
  }
  return 'laptopmatch08-21';
}

export const AFFILIATE_PARTNER_CONFIGS = [
  {
    id: 'amazon-in',
    name: 'Amazon India',
    domain: 'amazon.in',
    type: 'marketplace',
    badge: 'Amazon Partner',
    disclosure_badge: 'Amazon Associate Program',
    associateTag: 'laptopmatch08-21',
    supportedBrands: ['all'],
    buildUrl: (laptop: Laptop) => {
      const tag = getAmazonAssociateTag();
      const query = `${laptop.brand} ${laptop.model}`;
      return `https://www.amazon.in/s?k=${encodeURIComponent(query)}&tag=${encodeURIComponent(tag)}`;
    }
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    domain: 'flipkart.com',
    type: 'marketplace',
    badge: 'Flipkart Partner',
    disclosure_badge: 'Flipkart Affiliate Network',
    associateTag: 'laptopmatch',
    supportedBrands: ['all'],
    buildUrl: (laptop: Laptop) => {
      const query = `${laptop.brand} ${laptop.model}`;
      return `https://www.flipkart.com/search?q=${encodeURIComponent(query)}&affid=laptopmatch`;
    }
  },
  {
    id: 'lenovo-store',
    name: 'Lenovo Official Store',
    domain: 'lenovo.com',
    type: 'manufacturer',
    badge: 'Lenovo Edu Partner',
    disclosure_badge: 'Lenovo Student Referral',
    associateTag: 'laptopmatch',
    supportedBrands: ['Lenovo'],
    buildUrl: (laptop: Laptop) => {
      return `https://www.lenovo.com/in/en/d/deals/student-laptops/?cid=in:affiliate:laptopmatch&model=${encodeURIComponent(laptop.slug)}`;
    }
  },
  {
    id: 'apple-store',
    name: 'Apple Education Store',
    domain: 'apple.com',
    type: 'manufacturer',
    badge: 'Apple University Partner',
    disclosure_badge: 'Apple Performance Partners',
    associateTag: 'laptopmatch',
    supportedBrands: ['Apple'],
    buildUrl: (laptop: Laptop) => {
      return `https://www.apple.com/in-edu/shop/buy-mac/${laptop.slug.includes('air') ? 'macbook-air' : 'macbook-pro'}?cid=in:affiliate:laptopmatch`;
    }
  },
  {
    id: 'dell-store',
    name: 'Dell Official Store',
    domain: 'dell.com',
    type: 'manufacturer',
    badge: 'Dell Student Partner',
    disclosure_badge: 'Dell University Affiliate',
    associateTag: 'laptopmatch',
    supportedBrands: ['Dell'],
    buildUrl: (laptop: Laptop) => {
      return `https://www.dell.com/en-in/shop/deals/student-laptop-deals?affid=laptopmatch&q=${encodeURIComponent(laptop.model)}`;
    }
  },
  {
    id: 'asus-store',
    name: 'ASUS Official Store',
    domain: 'asus.com',
    type: 'manufacturer',
    badge: 'ASUS Edu Partner',
    disclosure_badge: 'ASUS Affiliate Program',
    associateTag: 'laptopmatch',
    supportedBrands: ['ASUS'],
    buildUrl: (laptop: Laptop) => {
      return `https://in.store.asus.com/student-offers?aff_id=laptopmatch&q=${encodeURIComponent(laptop.model)}`;
    }
  }
];

/**
 * Returns all active affiliate offers available for a specific laptop model.
 */
export function getAffiliateOffersForLaptop(laptop: Laptop): AffiliateOffer[] {
  const offers: AffiliateOffer[] = [];

  for (const partner of AFFILIATE_PARTNER_CONFIGS) {
    const isBrandSupported = partner.supportedBrands.includes('all') || 
                             partner.supportedBrands.includes(laptop.brand);

    if (isBrandSupported) {
      const rawUrl = partner.buildUrl(laptop);
      offers.push({
        retailer_id: partner.id,
        retailer_name: partner.name,
        partner_name: partner.name,
        retailer_domain: partner.domain,
        badge_label: partner.badge,
        disclosure_badge: partner.disclosure_badge,
        affiliate_url: rawUrl,
        is_partner: true,
        disclosure_note: 'LaptopMatch may earn an affiliate commission from qualifying student purchases at no extra cost.',
        price_text: laptop.reference_price_inr 
          ? `Check Price (~₹${laptop.reference_price_inr.toLocaleString('en-IN')})`
          : 'Check Availability'
      });
    }
  }

  return offers;
}

/**
 * Returns the primary recommended affiliate partner for quick CTAs.
 */
export function getPrimaryAffiliateOffer(laptop: Laptop): AffiliateOffer | null {
  const offers = getAffiliateOffersForLaptop(laptop);
  // Prioritize direct manufacturer educational store if available, else Amazon India
  const brandDirect = offers.find(o => o.retailer_domain.includes(laptop.brand.toLowerCase()));
  if (brandDirect) return brandDirect;
  return offers.find(o => o.retailer_id === 'amazon-in') || offers[0] || null;
}

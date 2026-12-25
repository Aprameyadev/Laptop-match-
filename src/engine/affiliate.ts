import type { Laptop, AffiliateOffer } from '../types.ts';

/**
 * Partner Retailer Affiliate Generator for LaptopMatch
 * Generates verified partner links with clear disclosure and tracking attribution.
 */

const MONETIZATION_STORAGE_KEY = 'laptopmatch_monetization_settings';
export const DEFAULT_AMAZON_ASSOCIATE_TAG = 'laptopmatch08-21';

/**
 * Optional built-in per-laptop Amazon product links or ASINs (keyed by laptop.slug).
 * Paste exported overrides from the Monetization dashboard here to make direct links
 * permanent defaults for all public visitors.
 */
export const DEFAULT_AMAZON_LINKS: Record<string, string> = {};

function readStoredMonetizationSettings(): Record<string, unknown> | null {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = localStorage.getItem(MONETIZATION_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>;
        }
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function getAmazonAssociateTag(): string {
  const parsed = readStoredMonetizationSettings();
  if (
    parsed &&
    typeof parsed.amazonAssociateTag === 'string' &&
    parsed.amazonAssociateTag.trim()
  ) {
    return parsed.amazonAssociateTag.trim();
  }
  return DEFAULT_AMAZON_ASSOCIATE_TAG;
}

export function getCustomAmazonLinks(): Record<string, string> {
  const parsed = readStoredMonetizationSettings();
  if (
    parsed &&
    parsed.customAmazonLinks &&
    typeof parsed.customAmazonLinks === 'object' &&
    !Array.isArray(parsed.customAmazonLinks)
  ) {
    const clean: Record<string, string> = {};
    for (const [slug, val] of Object.entries(parsed.customAmazonLinks as Record<string, unknown>)) {
      if (typeof val === 'string' && val.trim()) {
        clean[slug] = val.trim();
      }
    }
    return clean;
  }
  return {};
}

export interface NormalizedAmazonLinkResult {
  isValid: boolean;
  url?: string;
  format?: 'asin' | 'amazon-url' | 'short-url';
  error?: string;
}

/**
 * Normalizes and validates an Amazon ASIN (10 alphanumeric chars), an amazon.in product URL,
 * or an amzn.to short link. Injects/preserves the active Associate Tag on ASINs and amazon.in URLs.
 */
export function normalizeAmazonInput(rawInput: string, tag: string = getAmazonAssociateTag()): NormalizedAmazonLinkResult {
  const cleanTag = (typeof tag === 'string' && tag.trim()) ? tag.trim() : DEFAULT_AMAZON_ASSOCIATE_TAG;
  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : '';
  if (!trimmed) {
    return { isValid: false, error: 'Input is empty.' };
  }

  // 1. Check 10-character Amazon ASIN (e.g. B0B3C57XLR)
  if (/^[A-Za-z0-9]{10}$/.test(trimmed)) {
    const asin = trimmed.toUpperCase();
    return {
      isValid: true,
      format: 'asin',
      url: `https://www.amazon.in/dp/${asin}?tag=${encodeURIComponent(cleanTag)}`
    };
  }

  // 2. Allow protocol-less amazon.in or amzn.to domains pasted directly
  let candidateUrl = trimmed;
  if (/^(www\.)?(amazon\.in|amzn\.to)\//i.test(candidateUrl)) {
    candidateUrl = `https://${candidateUrl}`;
  }

  try {
    const parsed = new URL(candidateUrl);

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        isValid: false,
        error: 'Only HTTPS Amazon links or 10-character ASINs are supported.'
      };
    }

    if (parsed.username || parsed.password) {
      return {
        isValid: false,
        error: 'Amazon links with embedded credentials are not permitted.'
      };
    }

    if (parsed.port && parsed.port !== '443' && parsed.port !== '80') {
      return {
        isValid: false,
        error: 'Amazon links with non-default ports are not permitted.'
      };
    }

    // Upgrade http to https and drop default port
    parsed.protocol = 'https:';
    parsed.port = '';
    const host = parsed.hostname.toLowerCase();

    // 3. Official Amazon short links (amzn.to) already carry embedded attribution
    if (host === 'amzn.to' || host === 'www.amzn.to') {
      if (!parsed.pathname || parsed.pathname === '/') {
        return {
          isValid: false,
          error: 'Enter the full amzn.to short link (for example https://amzn.to/3xYzAbC).'
        };
      }
      return {
        isValid: true,
        format: 'short-url',
        url: parsed.toString()
      };
    }

    // 4. Amazon India URLs (ensure active associate tag is attached)
    if (host === 'amazon.in' || host.endsWith('.amazon.in')) {
      parsed.searchParams.set('tag', cleanTag);
      return {
        isValid: true,
        format: 'amazon-url',
        url: parsed.toString()
      };
    }

    return {
      isValid: false,
      error: 'Enter a 10-character ASIN (e.g. B0B3C57XLR), an amazon.in URL, or an amzn.to short link.'
    };
  } catch {
    return {
      isValid: false,
      error: 'Enter a valid 10-character ASIN, amazon.in URL, or amzn.to short link.'
    };
  }
}

export interface ResolvedAmazonUrl {
  url: string;
  isDirect: boolean;
  format: 'asin' | 'amazon-url' | 'short-url' | 'search';
  source: 'override' | 'catalog' | 'search';
}

/**
 * Resolves the outbound Amazon India affiliate URL for a laptop:
 * Priority: Monetization dashboard override -> Catalog default -> Tagged Amazon search fallback.
 */
export function buildAmazonAffiliateUrl(laptop: Laptop, overrideInput?: string, tagOverride?: string): ResolvedAmazonUrl {
  const tag = (tagOverride && tagOverride.trim()) ? tagOverride.trim() : getAmazonAssociateTag();

  if (overrideInput !== undefined) {
    const trimmed = overrideInput.trim();
    if (trimmed) {
      const normalized = normalizeAmazonInput(trimmed, tag);
      if (normalized.isValid && normalized.url && normalized.format) {
        return {
          url: normalized.url,
          isDirect: true,
          format: normalized.format,
          source: 'override'
        };
      }
    }
  } else {
    const customLinks = getCustomAmazonLinks();
    const storedOverride = Object.prototype.hasOwnProperty.call(customLinks, laptop.slug)
      ? customLinks[laptop.slug]
      : undefined;
    if (storedOverride) {
      const normalized = normalizeAmazonInput(storedOverride, tag);
      if (normalized.isValid && normalized.url && normalized.format) {
        return {
          url: normalized.url,
          isDirect: true,
          format: normalized.format,
          source: 'override'
        };
      }
    }

    const defaultOverride = Object.prototype.hasOwnProperty.call(DEFAULT_AMAZON_LINKS, laptop.slug)
      ? DEFAULT_AMAZON_LINKS[laptop.slug]
      : '';
    const catalogCandidate = defaultOverride || laptop.amazonUrl || laptop.amazonAsin || '';
    if (catalogCandidate) {
      const normalized = normalizeAmazonInput(catalogCandidate, tag);
      if (normalized.isValid && normalized.url && normalized.format) {
        return {
          url: normalized.url,
          isDirect: true,
          format: normalized.format,
          source: 'catalog'
        };
      }
    }
  }

  const query = `${laptop.brand} ${laptop.model}`;
  return {
    url: `https://www.amazon.in/s?k=${encodeURIComponent(query)}&tag=${encodeURIComponent(tag)}`,
    isDirect: false,
    format: 'search',
    source: 'search'
  };
}

export const AFFILIATE_PARTNER_CONFIGS = [
  {
    id: 'amazon-in',
    name: 'Amazon India',
    domain: 'amazon.in',
    type: 'marketplace',
    badge: 'Amazon Partner',
    disclosure_badge: 'Amazon Associate Program',
    associateTag: DEFAULT_AMAZON_ASSOCIATE_TAG,
    supportedBrands: ['all'],
    buildUrl: (laptop: Laptop) => buildAmazonAffiliateUrl(laptop).url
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
 * Returns the Amazon India affiliate offer for a laptop.
 */
export function getAmazonOffer(laptop: Laptop): AffiliateOffer | null {
  const offers = getAffiliateOffersForLaptop(laptop);
  return offers.find(o => o.retailer_id === 'amazon-in') || null;
}

/**
 * Returns the manufacturer/OEM official store offer if supported for the laptop's brand.
 */
export function getBrandDirectOffer(laptop: Laptop): AffiliateOffer | null {
  const offers = getAffiliateOffersForLaptop(laptop);
  return offers.find(o =>
    o.retailer_id !== 'amazon-in' &&
    o.retailer_id !== 'flipkart' &&
    o.retailer_domain.includes(laptop.brand.toLowerCase())
  ) || null;
}

/**
 * Returns the primary recommended affiliate partner for quick CTAs (Amazon India first).
 */
export function getPrimaryAffiliateOffer(laptop: Laptop): AffiliateOffer | null {
  const offers = getAffiliateOffersForLaptop(laptop);
  return offers.find(o => o.retailer_id === 'amazon-in') || offers[0] || null;
}

import { useEffect } from 'react';

import { Laptop } from '../types.ts';

/**
 * Dynamic SEO & Social Meta Injector Utility
 * 
 * Dynamically injects and manages:
 * - <title>
 * - <meta name="description">
 * - OpenGraph tags (<meta property="og:title">, "og:description", "og:type", "og:url", "og:image", "og:site_name")
 * - Twitter Card tags (<meta name="twitter:card">, "twitter:title", "twitter:description", "twitter:image")
 * - Canonical link (<link rel="canonical">)
 * - Schema.org JSON-LD Structured Data (<script type="application/ld+json">)
 */

export interface MetaConfig {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article' | 'product';
  imageUrl?: string;
  imageAlt?: string;
  jsonLd?: Record<string, any> | Record<string, any>[];
  keywords?: string[];
}

export function getSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return window.location.origin;
  }
  return 'https://laptop-match-eight.vercel.app';
}

const SITE_NAME = 'LaptopMatch';

/**
 * Helper to update or create a <meta> tag with either name or property attribute.
 */
function setMetaTag(attributeName: 'name' | 'property', attributeValue: string, content: string | undefined): void {
  if (typeof document === 'undefined') return;

  if (content === undefined || content === '') {
    const existing = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
    if (existing) existing.remove();
    return;
  }

  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Helper to update or create the <link rel="canonical"> tag.
 */
function setCanonicalUrl(url: string | undefined): void {
  if (typeof document === 'undefined') return;

  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!url) {
    if (link) link.remove();
    return;
  }

  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

/**
 * Helper to update or inject JSON-LD script into <head>.
 */
function setJsonLd(id: string, data: Record<string, any> | Record<string, any>[] | undefined): void {
  if (typeof document === 'undefined') return;

  const scriptId = `json-ld-${id}`;
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;

  if (!data) {
    if (script) script.remove();
    return;
  }

  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data, null, 2);
}

/**
 * Apply full SEO metadata to the DOM dynamically.
 */
export function applyPageMetadata(config: MetaConfig): () => void {
  if (typeof document === 'undefined') return () => {};

  const origin = getSiteOrigin();
  const defaultImage = `${origin}/favicon.svg`;
  const canonicalUrl = config.canonicalPath 
    ? `${origin}${config.canonicalPath.startsWith('/') ? config.canonicalPath : `/${config.canonicalPath}`}`
    : `${origin}${typeof window !== 'undefined' ? window.location.pathname : ''}`;

  // 1. Update Title
  document.title = config.title;

  // 2. Standard Search Meta
  setMetaTag('name', 'description', config.description);
  if (config.keywords && config.keywords.length > 0) {
    setMetaTag('name', 'keywords', config.keywords.join(', '));
  }

  // 3. OpenGraph tags
  setMetaTag('property', 'og:title', config.title);
  setMetaTag('property', 'og:description', config.description);
  setMetaTag('property', 'og:type', config.ogType || 'website');
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:image', config.imageUrl || defaultImage);

  // 4. Twitter tags
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', config.title);
  setMetaTag('name', 'twitter:description', config.description);
  setMetaTag('name', 'twitter:image', config.imageUrl || defaultImage);
  if (config.imageAlt) {
    setMetaTag('name', 'twitter:image:alt', config.imageAlt);
  }

  // 5. Canonical link
  setCanonicalUrl(canonicalUrl);

  // 6. JSON-LD structured data (clear stale data when current route omits jsonLd)
  setJsonLd('page-seo', config.jsonLd);

  // Return cleanup function to remove stale JSON-LD when leaving route
  return () => {
    setJsonLd('page-seo', undefined);
  };
}

/**
 * React hook to automatically inject dynamic meta tags on mount or dependency changes.
 */
export function usePageMetadata(config: MetaConfig | null | undefined): void {
  let serializedJsonLd = '';
  try {
    serializedJsonLd = config?.jsonLd ? JSON.stringify(config.jsonLd) : '';
  } catch {
    serializedJsonLd = '';
  }

  useEffect(() => {
    if (!config) return;
    const cleanup = applyPageMetadata(config);
    return cleanup;
  }, [
    config?.title,
    config?.description,
    config?.canonicalPath,
    config?.ogType,
    config?.imageUrl,
    serializedJsonLd
  ]);
}

/**
 * Generate rich SEO config specifically for a laptop model.
 */
export function buildLaptopMetadata(laptop: Laptop | {
  brand: string;
  model: string;
  series?: string;
  slug: string;
  cpu?: string;
  processor?: string;
  ram: number;
  storage: number;
  display_size: number;
  operating_system: string;
  gpu?: string;
  battery?: string;
  reference_price_inr?: number;
  display_price_text?: string;
  key_tradeoffs?: string[];
  best_for_workloads?: string[];
  engineering_score?: number;
  coding_score?: number;
  value_score?: number;
  verified_at?: string;
}): MetaConfig {
  const processorName = ('cpu' in laptop && laptop.cpu) ? laptop.cpu : (('processor' in laptop && laptop.processor) ? laptop.processor : 'Multi-Core Processor');

  const priceFormatted = laptop.reference_price_inr 
    ? `₹${laptop.reference_price_inr.toLocaleString('en-IN')}` 
    : (laptop.display_price_text || 'Student Pricing');

  const title = `${laptop.brand} ${laptop.model} (${processorName}, ${laptop.ram}GB RAM) – Student Review & Price (${priceFormatted}) | LaptopMatch`;
  
  // High-CTR, search-optimized meta description (135 - 155 chars)
  const description = `Is ${laptop.brand} ${laptop.model} worth ${priceFormatted} for college? Read verified benchmarks for engineering, coding, battery (${laptop.battery || 'tested'}), and real student tradeoffs.`;

  const origin = getSiteOrigin();
  const hasPrice = typeof laptop.reference_price_inr === 'number' && Number.isFinite(laptop.reference_price_inr) && laptop.reference_price_inr > 0;

  // Schema.org Product Structured Data (omits fabricated ratings and fallback prices)
  const jsonLd: Record<string, any> = {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": `${laptop.brand} ${laptop.model}`,
    "image": `${origin}/favicon.svg`,
    "description": `${laptop.brand} ${laptop.model} with ${processorName}, ${laptop.ram}GB RAM, ${laptop.storage}GB SSD, running ${laptop.operating_system}. Evaluated for engineering, programming, and university coursework.`,
    "brand": {
      "@type": "Brand",
      "name": laptop.brand
    },
    "category": "Electronics > Computers > Laptops"
  };

  if (hasPrice) {
    jsonLd.offers = {
      "@type": "Offer",
      "priceCurrency": "INR",
      "price": String(laptop.reference_price_inr),
      "priceValidUntil": "2026-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": "https://schema.org/InStock",
      "url": `${origin}/laptops/${laptop.slug}`
    };
  }

  if (typeof laptop.value_score === 'number') {
    const scoreParts: string[] = [];
    if (typeof laptop.engineering_score === 'number') {
      scoreParts.push(`${laptop.engineering_score}/100 in academic engineering evaluations`);
    }
    if (typeof laptop.coding_score === 'number') {
      scoreParts.push(`${laptop.coding_score}/100 in programming evaluations`);
    }
    jsonLd.review = {
      "@type": "Review",
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": (laptop.value_score / 20).toFixed(1),
        "bestRating": "5"
      },
      "author": {
        "@type": "Organization",
        "name": "LaptopMatch Engineering & Academic Testing Lab"
      },
      "datePublished": laptop.verified_at || "2026-08-15",
      "reviewBody": scoreParts.length > 0
        ? `${laptop.brand} ${laptop.model} scored ${scoreParts.join(' and ')}.`
        : `${laptop.brand} ${laptop.model} evaluated for university student coursework.`
    };
  }

  const keywords = [
    `${laptop.brand} ${laptop.model}`,
    `${laptop.brand} ${laptop.model} student review`,
    `${laptop.brand} ${laptop.model} price in india`,
    `${laptop.brand} laptop for coding`,
    `${laptop.brand} laptop for engineering`,
    `best laptops under ${priceFormatted}`,
    `${processorName} student laptop`
  ];

  return {
    title,
    description,
    canonicalPath: `/laptops/${laptop.slug}`,
    ogType: 'product',
    jsonLd,
    keywords
  };
}

/**
 * Generate rich SEO config specifically for a curated buying guide.
 */
export function buildGuideMetadata(guide: {
  slug: string;
  title: string;
  metaDescription: string;
  category: string;
  readingTime?: string;
  introduction?: string;
}): MetaConfig {
  const title = `${guide.title} | Student Laptop Buying Guide (2026) | LaptopMatch`;
  const description = guide.metaDescription;

  const origin = getSiteOrigin();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": guide.title,
    "description": guide.metaDescription,
    "image": `${origin}/favicon.svg`,
    "author": {
      "@type": "Organization",
      "name": "LaptopMatch Academic Research Team"
    },
    "publisher": {
      "@type": "Organization",
      "name": "LaptopMatch",
      "logo": {
        "@type": "ImageObject",
        "url": `${origin}/favicon.svg`
      }
    },
    "datePublished": "2026-08-01",
    "dateModified": "2026-09-17",
    "inLanguage": "en-US",
    "mainEntityOfPage": `${origin}/${guide.slug}`,
    "about": {
      "@type": "Thing",
      "name": "College Student Laptops & Hardware Benchmarks"
    }
  };

  const keywords = [
    guide.title.toLowerCase(),
    'student laptop guide 2026',
    'laptop for college students india',
    'engineering laptops benchmarks',
    'coding laptops recommendation',
    'best budget student laptops'
  ];

  return {
    title,
    description,
    canonicalPath: `/${guide.slug}`,
    ogType: 'article',
    jsonLd,
    keywords
  };
}

/**
 * Dedicated hook for laptop detail pages.
 * Accepts a Laptop or null/undefined, automatically computes rich OpenGraph, Twitter, and Schema.org metadata.
 */
export function useLaptopMetadata(laptop: Parameters<typeof buildLaptopMetadata>[0] | null | undefined): void {
  useEffect(() => {
    if (!laptop) return;
    const config = buildLaptopMetadata(laptop);
    const cleanup = applyPageMetadata(config);
    return cleanup;
  }, [
    laptop?.slug,
    laptop?.brand,
    laptop?.model,
    ('reference_price_inr' in (laptop || {})) ? (laptop as any).reference_price_inr : undefined,
    laptop?.ram
  ]);
}

/**
 * Dedicated hook for buying guide pages.
 * Accepts a Guide configuration, automatically computes rich Article, OpenGraph, and Schema.org metadata.
 */
export function useGuideMetadata(guide: Parameters<typeof buildGuideMetadata>[0] | null | undefined): void {
  useEffect(() => {
    if (!guide) return;
    const config = buildGuideMetadata(guide);
    const cleanup = applyPageMetadata(config);
    return cleanup;
  }, [
    guide?.slug,
    guide?.title,
    guide?.metaDescription
  ]);
}


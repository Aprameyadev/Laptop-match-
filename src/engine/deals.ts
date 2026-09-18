import { REAL_LAPTOPS_CATALOG } from '../data/laptops.ts';
import { Laptop, StudentDeal } from '../types.ts';

/**
 * Deal & Price Drop Computation Engine for Indian College Students
 * Analyzes laptop catalog with realistic MRP, current market deal prices,
 * student discount stacking (UNiDAYS, Apple Edu, OEM Student Corners),
 * and bank card checkout offers.
 */

interface DealSeed {
  slug: string;
  mrp: number;
  dealPrice: number;
  dealBadge: 'ALL-TIME LOW' | 'FLASH DEAL' | 'STUDENT SPECIAL' | 'POPULAR VALUE' | 'LIMITED STOCK';
  dealBadgeColor: 'emerald' | 'amber' | 'rose' | 'indigo';
  dealReason: string;
  studentCoupon?: string;
  bankOffer: string;
  expires: string;
  amazonPrice: number;
  flipkartPrice: number;
  brandStorePrice: number;
}

const DEALS_SEED_DATA: DealSeed[] = [
  {
    slug: 'apple-macbook-air-m2-13',
    mrp: 99900,
    dealPrice: 79990,
    dealBadge: 'ALL-TIME LOW',
    dealBadgeColor: 'emerald',
    dealReason: '₹19,910 off MRP + Free Apple AirPods offer during University Promotion',
    studentCoupon: 'APPLE-UNI-EDU',
    bankOffer: '₹5,000 instant cashback on HDFC Bank Credit Cards',
    expires: 'Ends in 48 Hours',
    amazonPrice: 79990,
    flipkartPrice: 81990,
    brandStorePrice: 89900 // Apple Edu store includes AirPods
  },
  {
    slug: 'lenovo-loq-15-7435hs-rtx4050',
    mrp: 92990,
    dealPrice: 65990,
    dealBadge: 'FLASH DEAL',
    dealBadgeColor: 'rose',
    dealReason: 'Great value RTX 4050 6GB GDDR6 laptop under ₹66,000 for Engineering CAD',
    studentCoupon: 'UNIDAYS-LENOVO-7',
    bankOffer: '₹3,500 instant discount on ICICI & SBI Cards',
    expires: 'Limited Units at this price',
    amazonPrice: 65990,
    flipkartPrice: 66990,
    brandStorePrice: 64990
  },
  {
    slug: 'acer-aspire-lite-1235u',
    mrp: 52990,
    dealPrice: 32990,
    dealBadge: 'ALL-TIME LOW',
    dealBadgeColor: 'emerald',
    dealReason: '₹20,000 flat discount — best sub-₹35k 10-core laptop for 1st-year coding',
    studentCoupon: 'ACER-STUDENT-PASS',
    bankOffer: '₹1,500 instant discount on Federal & HDFC cards',
    expires: 'Back-to-School Stock Clearance',
    amazonPrice: 32990,
    flipkartPrice: 33490,
    brandStorePrice: 34990
  },
  {
    slug: 'acer-swift-go-14-oled-ultra7',
    mrp: 104990,
    dealPrice: 79990,
    dealBadge: 'STUDENT SPECIAL',
    dealBadgeColor: 'amber',
    dealReason: 'Intel Core Ultra 7 with 2.8K OLED 90Hz panel down by ₹25,000',
    studentCoupon: 'SWIFT-EDU-5',
    bankOffer: '₹4,000 instant discount on Axis & HDFC Credit Cards',
    expires: 'Flash Promotion',
    amazonPrice: 79990,
    flipkartPrice: 82990,
    brandStorePrice: 81990
  },
  {
    slug: 'asus-tuf-gaming-a15-7735hs-rtx4060',
    mrp: 119990,
    dealPrice: 87990,
    dealBadge: 'FLASH DEAL',
    dealBadgeColor: 'rose',
    dealReason: 'RTX 4060 8GB (140W TGP) with 90Whr battery for Mechanical & AI Deep Learning',
    studentCoupon: 'ASUS-ROG-STUDENT',
    bankOffer: '₹4,000 flat discount on HDFC Bank Cards',
    expires: 'Price Drop Alert Triggered',
    amazonPrice: 87990,
    flipkartPrice: 89990,
    brandStorePrice: 91990
  },
  {
    slug: 'asus-vivobook-16-12500h',
    mrp: 74990,
    dealPrice: 47990,
    dealBadge: 'POPULAR VALUE',
    dealBadgeColor: 'indigo',
    dealReason: '45W High-performance 12-core H-series CPU at budget U-series price',
    studentCoupon: 'VIVOBOOK-COLLEGE',
    bankOffer: '₹2,500 instant discount on OneCard & ICICI',
    expires: 'Semester Starter Deal',
    amazonPrice: 47990,
    flipkartPrice: 48990,
    brandStorePrice: 49990
  },
  {
    slug: 'lenovo-ideapad-slim-3-12450h',
    mrp: 68990,
    dealPrice: 44990,
    dealBadge: 'POPULAR VALUE',
    dealBadgeColor: 'indigo',
    dealReason: '16GB RAM + 8-core CPU out of the box — zero upgrades needed for 4 years',
    studentCoupon: 'LENOVO-CAMPUS-7',
    bankOffer: '₹2,000 instant cashback on any Credit Card EMI',
    expires: 'Valid this week',
    amazonPrice: 44990,
    flipkartPrice: 45990,
    brandStorePrice: 44490
  },
  {
    slug: 'hp-victus-15-13420h-rtx3050',
    mrp: 79990,
    dealPrice: 58990,
    dealBadge: 'LIMITED STOCK',
    dealBadgeColor: 'rose',
    dealReason: '₹21,000 reduction on dedicated GPU for Civil/CAD lab software',
    studentCoupon: 'HP-BACK2CAMPUS',
    bankOffer: '₹3,000 instant discount on SBI & Kotak Cards',
    expires: 'Only 14 units remaining',
    amazonPrice: 58990,
    flipkartPrice: 59990,
    brandStorePrice: 60990
  }
];

export function getAllStudentDeals(): StudentDeal[] {
  const deals: StudentDeal[] = [];

  for (const seed of DEALS_SEED_DATA) {
    const laptop = REAL_LAPTOPS_CATALOG.find(l => l.slug === seed.slug);
    if (!laptop) continue;

    const discountAmount = seed.mrp - seed.dealPrice;
    const discountPercentage = Math.round((discountAmount / seed.mrp) * 100);

    // Calculate effective student price (OEM student verification + bank card)
    let studentOemDiscount = Math.round(seed.dealPrice * 0.06);
    if (laptop.brand.toLowerCase() === 'apple') {
      studentOemDiscount = 8000;
    } else if (laptop.brand.toLowerCase() === 'lenovo') {
      studentOemDiscount = Math.round(seed.dealPrice * 0.07);
    }
    const bankDiscount = 3000;
    const effectiveStudentPrice = Math.max(10000, seed.dealPrice - studentOemDiscount - bankDiscount);

    // Retailer offers
    const partnerId = laptop.brand.toLowerCase() === 'apple' ? 'apple-store'
                    : laptop.brand.toLowerCase() === 'lenovo' ? 'lenovo-store'
                    : laptop.brand.toLowerCase() === 'dell' ? 'dell-store'
                    : 'amazon-in';

    const retailerOffers = [
      {
        retailer: 'Amazon India',
        domain: 'amazon.in',
        price: seed.amazonPrice,
        inStock: true,
        redirectUrl: `/api/affiliate/redirect?laptop_slug=${encodeURIComponent(laptop.slug)}&partner_id=amazon-in`,
        isPrimary: seed.amazonPrice <= seed.flipkartPrice
      },
      {
        retailer: 'Flipkart',
        domain: 'flipkart.com',
        price: seed.flipkartPrice,
        inStock: true,
        redirectUrl: `/api/affiliate/redirect?laptop_slug=${encodeURIComponent(laptop.slug)}&partner_id=flipkart`,
        isPrimary: seed.flipkartPrice < seed.amazonPrice
      },
      {
        retailer: `${laptop.brand} Official Store`,
        domain: `${laptop.brand.toLowerCase()}.com`,
        price: seed.brandStorePrice,
        inStock: true,
        redirectUrl: `/api/affiliate/redirect?laptop_slug=${encodeURIComponent(laptop.slug)}&partner_id=${partnerId}`,
        isPrimary: false
      }
    ];

    deals.push({
      id: `deal-${laptop.slug}`,
      laptop,
      mrp_inr: seed.mrp,
      deal_price_inr: seed.dealPrice,
      effective_student_price_inr: effectiveStudentPrice,
      discount_percentage: discountPercentage,
      discount_amount_inr: discountAmount,
      deal_badge: seed.dealBadge,
      deal_badge_color: seed.dealBadgeColor,
      deal_reason: seed.dealReason,
      student_coupon_code: seed.studentCoupon,
      bank_offer_text: seed.bankOffer,
      retailer_offers: retailerOffers,
      expires_at_label: seed.expires
    });
  }

  return deals;
}

export function getDealForLaptop(laptopSlug: string): StudentDeal | undefined {
  const deals = getAllStudentDeals();
  return deals.find(d => d.laptop.slug === laptopSlug);
}

export function formatIndianCurrency(num: number): string {
  return `₹${num.toLocaleString('en-IN')}`;
}

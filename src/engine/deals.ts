import { REAL_LAPTOPS_CATALOG } from '../data/laptops.ts';
import type { Laptop, StudentDeal } from '../types.ts';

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
    dealReason: 'M2 (16GB/512GB) with silent fanless design and up to 18 hours battery for CS & campus lectures',
    studentCoupon: 'APPLE-UNI-EDU',
    bankOffer: 'Verify current bank cashback offers at checkout',
    expires: 'Indicative student promotion',
    amazonPrice: 79990,
    flipkartPrice: 81990,
    brandStorePrice: 89900
  },
  {
    slug: 'lenovo-loq-15-intel-rtx-4050',
    mrp: 92990,
    dealPrice: 72990,
    dealBadge: 'FLASH DEAL',
    dealBadgeColor: 'rose',
    dealReason: 'Core i5-13450HX + RTX 4050 6GB (95W TGP) with 100% sRGB 144Hz panel for Engineering CAD & AI',
    studentCoupon: 'UNIDAYS-LENOVO-7',
    bankOffer: 'Check Lenovo Edu & card EMI offers before checkout',
    expires: 'Indicative offer',
    amazonPrice: 72990,
    flipkartPrice: 74990,
    brandStorePrice: 71990
  },
  {
    slug: 'acer-aspire-5-intel-core-i5-13th-gen',
    mrp: 62990,
    dealPrice: 47990,
    dealBadge: 'ALL-TIME LOW',
    dealBadgeColor: 'emerald',
    dealReason: 'Core i5-1335U, 16GB LPDDR5, and Thunderbolt 4 under ₹50,000 for 1st-year coding & coursework',
    studentCoupon: 'ACER-STUDENT-PASS',
    bankOffer: 'Check eligible card instant discounts on retailer page',
    expires: 'Indicative budget deal',
    amazonPrice: 47990,
    flipkartPrice: 48490,
    brandStorePrice: 49990
  },
  {
    slug: 'asus-zenbook-14-oled-um3406',
    mrp: 109990,
    dealPrice: 89990,
    dealBadge: 'STUDENT SPECIAL',
    dealBadgeColor: 'amber',
    dealReason: 'Ryzen 7 8845HS + 3K 120Hz OLED (100% DCI-P3) and 1TB SSD in a 1.28kg metal chassis',
    studentCoupon: 'ASUS-EDU-OFFER',
    bankOffer: 'Check bank card offers & exchange bonuses at checkout',
    expires: 'Indicative student deal',
    amazonPrice: 89990,
    flipkartPrice: 91990,
    brandStorePrice: 88990
  },
  {
    slug: 'asus-tuf-gaming-a15-ryzen-7-rtx-3050',
    mrp: 79990,
    dealPrice: 61990,
    dealBadge: 'FLASH DEAL',
    dealBadgeColor: 'rose',
    dealReason: 'Ryzen 7 7435HS + RTX 3050 4GB (75W TGP) with upgradeable DDR5 RAM for CAD & 1080p gaming',
    studentCoupon: 'ASUS-CAMPUS',
    bankOffer: 'Verify current festive or bank card discounts online',
    expires: 'Indicative offer',
    amazonPrice: 61990,
    flipkartPrice: 62990,
    brandStorePrice: 63490
  },
  {
    slug: 'hp-pavilion-15-intel-core-i5-13th-gen',
    mrp: 72990,
    dealPrice: 56990,
    dealBadge: 'POPULAR VALUE',
    dealBadgeColor: 'indigo',
    dealReason: 'Core i5-1335U with upgradeable 16GB RAM, backlit keyboard, and B&O stereo speakers',
    studentCoupon: 'HP-BACK2CAMPUS',
    bankOffer: 'Check student store & card cashback offers',
    expires: 'Indicative deal',
    amazonPrice: 56990,
    flipkartPrice: 57990,
    brandStorePrice: 58990
  },
  {
    slug: 'lenovo-thinkpad-e14-gen-5-amd',
    mrp: 78990,
    dealPrice: 58990,
    dealBadge: 'POPULAR VALUE',
    dealBadgeColor: 'indigo',
    dealReason: 'Ryzen 5 7530U, 16GB upgradeable RAM, RJ-45 Ethernet & MIL-STD-810H ThinkPad durability',
    studentCoupon: 'LENOVO-CAMPUS-7',
    bankOffer: 'Verify Lenovo Education Store pricing for students',
    expires: 'Indicative deal',
    amazonPrice: 58990,
    flipkartPrice: 59990,
    brandStorePrice: 57990
  },
  {
    slug: 'dell-inspiron-14-5430-intel-core-i5',
    mrp: 82990,
    dealPrice: 64990,
    dealBadge: 'LIMITED STOCK',
    dealBadgeColor: 'rose',
    dealReason: '16:10 FHD+ anti-glare display, Thunderbolt 4, and 1080p webcam for online lectures & coding',
    studentCoupon: 'DELL-STUDENT-IN',
    bankOffer: 'Check Dell Student Discount & bank offers online',
    expires: 'Indicative offer',
    amazonPrice: 64990,
    flipkartPrice: 65990,
    brandStorePrice: 66990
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

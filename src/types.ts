export type DataStatus = 'Verified' | 'Development data';

export interface Laptop {
  id: string;
  slug: string;
  brand: string;
  model: string;
  series: string;
  currency: string;
  reference_price_inr?: number; // MSRP reference or undefined
  display_price_text?: string;  // e.g. "Price unavailable" or "₹54,990 (MSRP Ref)"
  amazonAsin?: string;          // Optional direct Amazon ASIN (e.g. "B0B3C57XLR")
  amazonUrl?: string;           // Optional direct Amazon product URL or amzn.to short link
  
  // Specifications
  cpu: string;
  cpu_brand: 'Intel' | 'AMD' | 'Apple';
  cpu_generation: string;
  gpu: string;
  gpu_vram: string; // e.g. "Integrated", "4GB GDDR6", "Unified Memory"
  ram: number; // in GB
  ram_type: string; // e.g. "LPDDR5", "DDR4", "Unified"
  ram_upgradeable: boolean;
  storage: number; // in GB
  storage_type: string; // e.g. "NVMe SSD"
  display_size: number; // e.g. 14, 15.6, 13.6
  resolution: string; // e.g. "1920x1080", "2560x1664", "2880x1800"
  refresh_rate: number; // e.g. 60, 120, 144
  panel_type: string; // "IPS", "OLED", "Liquid Retina", "TN"
  color_gamut: string; // "100% sRGB", "45% NTSC", "100% DCI-P3"
  battery: string; // e.g. "56Wh", "52.6Wh", "70Wh"
  weight: number; // in kg e.g. 1.24, 1.4, 2.1
  operating_system: 'Windows 11' | 'macOS' | 'ChromeOS' | 'DOS/Linux';
  ports: string[];
  wifi: string;
  webcam: string;
  build_quality: string;

  // Normalized Capability Scores (1-100)
  gaming_score: number;
  coding_score: number;
  engineering_score: number;
  creator_score: number;
  portability_score: number;
  battery_score: number;
  display_score: number;
  value_score: number;
  future_proof_score: number;

  // Realism & Trust metadata
  data_status: DataStatus;
  source_url: string;
  verified_at: string;
  created_at: string;
  updated_at: string;

  // Editorial Suitability Guides
  who_its_for: string;
  who_should_avoid: string;
  performance_overview: string;
  student_suitability: string;
  coding_suitability: string;
  gaming_suitability: string;
  pros: string[];
  cons: string[];
  warnings: string[];
  supported_software: string[];
}

export interface LaptopPrice {
  id: string;
  laptop_id: string;
  retailer_id: string;
  retailer_name: string;
  retailer_domain: string;
  price?: number;
  currency: string;
  in_stock: boolean;
  affiliate_eligible: boolean;
  direct_url: string;
  verified_at?: string;
  price_status: 'Available' | 'Price unavailable';
}

export interface LaptopSource {
  id: string;
  laptop_id: string;
  source_name: string;
  source_type: 'Manufacturer Spec Sheet' | 'Retailer' | 'Regulatory Documentation';
  spec_sheet_url: string;
  archived_at: string;
}

export interface Retailer {
  id: string;
  name: string;
  domain: string;
  is_allowed: boolean;
  region: string;
  official_partner: boolean;
}

export interface QuizAnswers {
  course: string;               // e.g. "Computer Science / IT", "Mechanical / Civil Engineering", "Graphic Design / Animation", "Business / Commerce / Arts", "Medicine / Biology", "General College"
  mainUse: string;              // e.g. "Coding and programming", "Engineering or CAD", "Design and creative work", "College work and classes", "Gaming", "Video editing"
  budget: number;               // Max budget in INR (e.g. 50000, 70000, 100000, 150000)
  gamingPreference: string;     // "No gaming", "Casual / Indie / Esports", "Heavy AAA titles"
  portabilityPreference: string;// "Ultra-portable (Daily carry < 1.4kg)", "Balanced (1.4kg - 1.8kg)", "Desk-bound / Power primary"
  batteryPreference: string;    // "All-day unplugged (8+ hours)", "Normal campus day (5-7 hours)", "Near power outlet most times"
  priorityFactor: string;       // "Maximum performance", "Battery & Portability", "Great display & keyboard", "Best value for money", "Longevity & upgradeability"
  preferredBrands: string[];    // e.g. ["Apple", "Lenovo", "ASUS", "Dell", "HP", "Acer"]
  requiredSoftware: string[];   // e.g. ["AutoCAD / SolidWorks", "VS Code / Docker", "Xcode (macOS required)", "Adobe Premiere / After Effects", "MATLAB", "MS Office / Web browser"]
}

export type RecommendationCategory = 'Best Match' | 'Best Value' | 'Best Performance';

export interface ScoreBreakdown {
  budgetFit: number;
  courseFit: number;
  primaryUseFit: number;
  softwareCompatibility: number;
  cpuPerformance: number;
  gpuSuitability: number;
  ramSuitability: number;
  storageSuitability: number;
  gamingSuitability: number;
  batterySuitability: number;
  portabilitySuitability: number;
  displayQuality: number;
  futureProofing: number;
  valueRatio: number;
  brandPreference: number;
  totalCalculated: number;
}

export interface RecommendationResult {
  laptop: Laptop;
  matchPercentage: number;
  category: RecommendationCategory;
  scoreBreakdown: ScoreBreakdown;
  reasons: string[];
  strengths: string[];
  weaknesses: string[];
  warnings: string[];
  priceDisplay: string;
}

export interface RecommendationSession {
  id: string;
  created_at: string;
  answers: QuizAnswers;
  top_laptop_slugs: string[];
}

export interface ComparisonSession {
  id: string;
  created_at: string;
  laptop_slugs: string[];
}

// User & Authentication Types
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  created_at: string;
  saved_laptops_count?: number;
  saved_results_count?: number;
}

export interface UserRecord extends UserProfile {
  password_hash: string;
  password_salt: string;
}

export interface UserSession {
  token: string;
  user_id: string;
  created_at: string;
  expires_at: string;
}

export interface PasswordResetRecord {
  token: string;
  user_id: string;
  email: string;
  created_at: string;
  expires_at: string;
  used: boolean;
}

export interface SavedRecommendationSummary {
  laptop_slug: string;
  laptop_name: string;
  laptop_brand: string;
  match_percentage: number;
  category: RecommendationCategory;
  price_display: string;
}

export interface SavedQuizResult {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  answers: QuizAnswers;
  top_recommendations: SavedRecommendationSummary[];
}

export interface SavedLaptopItem {
  id: string;
  user_id: string;
  laptop_id: string;
  laptop_slug: string;
  laptop: Laptop;
  saved_at: string;
  notes?: string;
}

// Affiliate Offer Types
export interface AffiliateOffer {
  retailer_id: string;
  retailer_name: string;
  partner_name: string;
  retailer_domain: string;
  badge_label: string;
  disclosure_badge?: string;
  affiliate_url: string;
  is_partner: boolean;
  disclosure_note: string;
  price_text?: string;
}

// Student Deal & Price Drop Alert Types
export interface StudentDeal {
  id: string;
  laptop: Laptop;
  mrp_inr: number;
  deal_price_inr: number;
  effective_student_price_inr: number;
  discount_percentage: number;
  discount_amount_inr: number;
  deal_badge: 'ALL-TIME LOW' | 'FLASH DEAL' | 'STUDENT SPECIAL' | 'POPULAR VALUE' | 'LIMITED STOCK';
  deal_badge_color: 'emerald' | 'amber' | 'rose' | 'indigo';
  deal_reason: string;
  student_coupon_code?: string;
  bank_offer_text: string;
  retailer_offers: Array<{
    retailer: string;
    domain: string;
    price: number;
    inStock: boolean;
    redirectUrl: string;
    isPrimary?: boolean;
  }>;
  expires_at_label: string;
}

export interface PriceAlert {
  id: string;
  laptop_id: string;
  laptop_slug: string;
  laptop_name: string;
  target_price_inr: number;
  current_price_inr: number;
  contact_type: 'email' | 'whatsapp';
  contact_value: string;
  created_at: string;
  status: 'active' | 'triggered' | 'dismissed';
}

export interface MonetizationSettings {
  amazonAssociateTag: string;
  earnKaroPublisherId: string;
  flipkartAffiliateId: string;
  cuelinksPublisherId: string;
  enableStudentCashbackNotes: boolean;
  customAmazonLinks?: Record<string, string>;
}

export interface AffiliateClickEvent {
  id: string;
  laptop_slug: string;
  laptop_name: string;
  partner_id: string;
  partner_name: string;
  timestamp: string;
  estimated_commission_inr: number;
  page_source: string;
}


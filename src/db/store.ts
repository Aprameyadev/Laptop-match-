import crypto from 'node:crypto';
import type { 
  Laptop, 
  LaptopPrice, 
  LaptopSource, 
  Retailer, 
  RecommendationSession, 
  ComparisonSession, 
  QuizAnswers,
  UserProfile,
  UserRecord,
  UserSession,
  PasswordResetRecord,
  SavedQuizResult,
  SavedLaptopItem,
  SavedRecommendationSummary,
  PriceAlert,
  AffiliateClickEvent
} from '../types.ts';
import { REAL_LAPTOPS_CATALOG, RETAILER_ALLOWLIST, MOCK_PRICES } from '../data/laptops.ts';

const MAX_RECOMMENDATION_SESSIONS = 1000;
const MAX_COMPARISON_SESSIONS = 1000;
const MAX_PRICE_ALERTS = 1000;
const MAX_RESET_TOKENS = 500;
const MAX_SESSIONS = 2000;

// Normalized In-Memory DB Store
class LaptopMatchDatabase {
  private laptops: Map<string, Laptop> = new Map();
  private laptopsBySlug: Map<string, Laptop> = new Map();
  private laptopPrices: Map<string, LaptopPrice[]> = new Map();
  private laptopSources: Map<string, LaptopSource[]> = new Map();
  private retailers: Map<string, Retailer> = new Map();
  private recommendationSessions: Map<string, RecommendationSession> = new Map();
  private comparisonSessions: Map<string, ComparisonSession> = new Map();
  private priceAlerts: Map<string, PriceAlert> = new Map();
  private affiliateClicks: AffiliateClickEvent[] = [];

  // User Authentication & Account Data
  private users: Map<string, UserRecord> = new Map();
  private sessions: Map<string, UserSession> = new Map();
  private resetTokens: Map<string, PasswordResetRecord> = new Map();
  private savedQuizResults: Map<string, SavedQuizResult> = new Map();
  private savedLaptops: Map<string, SavedLaptopItem> = new Map();

  constructor() {
    this.seed();
  }

  private seed() {
    // Seed retailers
    for (const r of RETAILER_ALLOWLIST) {
      this.retailers.set(r.id, r);
    }

    // Seed laptops, sources, and prices
    for (const lap of REAL_LAPTOPS_CATALOG) {
      this.laptops.set(lap.id, lap);
      this.laptopsBySlug.set(lap.slug.toLowerCase().trim(), lap);

      // Sources
      const src: LaptopSource = {
        id: `src-${lap.id}`,
        laptop_id: lap.id,
        source_name: `${lap.brand} Technical Specification Library`,
        source_type: 'Manufacturer Spec Sheet',
        spec_sheet_url: lap.source_url,
        archived_at: lap.verified_at
      };
      this.laptopSources.set(lap.id, [src]);
    }

    // Prices
    for (const p of MOCK_PRICES) {
      const existing = this.laptopPrices.get(p.laptop_id) || [];
      existing.push(p);
      this.laptopPrices.set(p.laptop_id, existing);
    }

    // Seed Demo User account (alex.sharma@university.edu / Student2026!)
    const demoUserId = 'usr-demo-alex-sharma';
    const demoUser: UserRecord = {
      id: demoUserId,
      email: 'student@university.edu',
      name: 'Alex Sharma',
      password_hash: 'ea0615e4a6eb63e6bbeb393d41291932231dc978d453444df7f9b9532534f2e4aa3b19c8169eb2af07bf9309b1d1b32eb85edf114ea39c8d7d2f205c09fa2ff1',
      password_salt: '0123456789abcdef0123456789abcdef',
      created_at: '2026-08-15T10:00:00.000Z'
    };
    this.users.set(demoUserId, demoUser);

    // Seed a saved laptop for demo user
    const mba = this.getLaptopBySlug('apple-macbook-air-m2-13');
    if (mba) {
      const savedLapId = `saved-${demoUserId}-${mba.id}`;
      this.savedLaptops.set(savedLapId, {
        id: savedLapId,
        user_id: demoUserId,
        laptop_id: mba.id,
        laptop_slug: mba.slug,
        laptop: mba,
        saved_at: '2026-09-01T14:20:00.000Z',
        notes: 'Top choice for portability & battery during campus lectures.'
      });
    }

    // Seed a saved quiz result for demo user
    const demoResultId = 'res-demo-cs-recommendation';
    this.savedQuizResults.set(demoResultId, {
      id: demoResultId,
      user_id: demoUserId,
      title: 'Computer Science & Software Development (₹90k)',
      created_at: '2026-09-05T16:45:00.000Z',
      answers: {
        course: 'Computer Science / IT',
        mainUse: 'Coding and programming',
        budget: 90000,
        gamingPreference: 'Casual / Indie / Esports',
        portabilityPreference: 'Balanced (1.4kg - 1.8kg)',
        batteryPreference: 'All-day unplugged (8+ hours)',
        priorityFactor: 'Battery & Portability',
        preferredBrands: ['Apple', 'Lenovo'],
        requiredSoftware: ['VS Code / Docker', 'Xcode (macOS required)']
      },
      top_recommendations: [
        {
          laptop_slug: 'apple-macbook-air-m2-13',
          laptop_name: 'MacBook Air 13-inch (M2)',
          laptop_brand: 'Apple',
          match_percentage: 96,
          category: 'Best Match',
          price_display: 'Price unavailable'
        },
        {
          laptop_slug: 'lenovo-thinkpad-e14-gen-5-amd',
          laptop_name: 'Lenovo ThinkPad E14 Gen 5 (AMD Ryzen 5)',
          laptop_brand: 'Lenovo',
          match_percentage: 91,
          category: 'Best Value',
          price_display: 'Price unavailable'
        }
      ]
    });
  }

  // --------------------------------------------------------------------------
  // User Authentication & Management Methods
  // --------------------------------------------------------------------------

  public createUser(userData: {
    id?: string;
    email: string;
    name: string;
    password_hash: string;
    password_salt: string;
  }): UserProfile {
    const id = userData.id || `usr-${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    const newUser: UserRecord = {
      id,
      email: userData.email.toLowerCase().trim(),
      name: userData.name.trim(),
      password_hash: userData.password_hash,
      password_salt: userData.password_salt,
      created_at: now
    };
    this.users.set(id, newUser);
    return this.sanitizeUser(newUser);
  }

  public getUserByEmail(email: string): UserRecord | undefined {
    const normalized = email.toLowerCase().trim();
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === normalized) {
        return u;
      }
    }
    return undefined;
  }

  public getUserById(id: string): UserRecord | undefined {
    return this.users.get(id);
  }

  public sanitizeUser(user: UserRecord): UserProfile {
    const savedLaptops = this.getSavedLaptopsForUser(user.id);
    const savedResults = this.getSavedQuizResultsForUser(user.id);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.created_at,
      saved_laptops_count: savedLaptops.length,
      saved_results_count: savedResults.length
    };
  }

  public updateUserPassword(userId: string, newHash: string, newSalt: string): boolean {
    const user = this.users.get(userId);
    if (!user) return false;
    user.password_hash = newHash;
    user.password_salt = newSalt;
    return true;
  }

  private pruneMapCap<K, V>(map: Map<K, V>, maxSize: number) {
    while (map.size > maxSize) {
      const oldestKey = map.keys().next().value;
      if (oldestKey === undefined) break;
      map.delete(oldestKey);
    }
  }

  private pruneExpiredSessions() {
    const now = Date.now();
    for (const [token, session] of this.sessions.entries()) {
      if (new Date(session.expires_at).getTime() < now) {
        this.sessions.delete(token);
      }
    }
    this.pruneMapCap(this.sessions, MAX_SESSIONS);
  }

  private pruneExpiredResetTokens() {
    const now = Date.now();
    for (const [token, record] of this.resetTokens.entries()) {
      if (record.used || new Date(record.expires_at).getTime() < now) {
        this.resetTokens.delete(token);
      }
    }
    this.pruneMapCap(this.resetTokens, MAX_RESET_TOKENS);
  }

  // Sessions
  public createSession(userId: string, token: string): UserSession {
    if (this.sessions.size >= MAX_SESSIONS) {
      this.pruneExpiredSessions();
    }
    const session: UserSession = {
      token,
      user_id: userId,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
    };
    this.sessions.set(token, session);
    return session;
  }

  public getSession(token: string): UserSession | undefined {
    const session = this.sessions.get(token);
    if (!session) return undefined;
    if (new Date(session.expires_at).getTime() < Date.now()) {
      this.sessions.delete(token);
      return undefined;
    }
    return session;
  }

  public deleteSession(token: string): boolean {
    return this.sessions.delete(token);
  }

  public deleteUserSessions(userId: string, exceptToken?: string): number {
    let removed = 0;
    for (const [token, session] of this.sessions.entries()) {
      if (session.user_id === userId && token !== exceptToken) {
        this.sessions.delete(token);
        removed += 1;
      }
    }
    return removed;
  }

  // Password Reset Tokens
  public createPasswordResetToken(email: string, token: string): PasswordResetRecord | null {
    const user = this.getUserByEmail(email);
    if (!user) return null;

    if (this.resetTokens.size >= MAX_RESET_TOKENS) {
      this.pruneExpiredResetTokens();
    }

    const record: PasswordResetRecord = {
      token,
      user_id: user.id,
      email: user.email,
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour
      used: false
    };
    this.resetTokens.set(token, record);
    return record;
  }

  public getPasswordResetToken(token: string): PasswordResetRecord | undefined {
    const record = this.resetTokens.get(token);
    if (!record) return undefined;
    if (record.used || new Date(record.expires_at).getTime() < Date.now()) {
      this.resetTokens.delete(token);
      return undefined;
    }
    return record;
  }

  public markPasswordResetUsed(token: string): boolean {
    const record = this.resetTokens.get(token);
    if (!record) return false;
    record.used = true;
    return true;
  }

  // --------------------------------------------------------------------------
  // Saved Laptops Methods
  // --------------------------------------------------------------------------

  public getSavedLaptopsForUser(userId: string): SavedLaptopItem[] {
    const result: SavedLaptopItem[] = [];
    for (const item of this.savedLaptops.values()) {
      if (item.user_id === userId) {
        // Refresh laptop object from catalog to ensure latest specs/prices
        const laptop = this.getLaptopById(item.laptop_id) || item.laptop;
        result.push({ ...item, laptop });
      }
    }
    return result.sort((a, b) => new Date(b.saved_at).getTime() - new Date(a.saved_at).getTime());
  }

  public saveLaptopForUser(userId: string, laptopSlug: string, notes?: string): SavedLaptopItem | null {
    const laptop = this.getLaptopBySlug(laptopSlug);
    if (!laptop) return null;

    const key = `saved-${userId}-${laptop.id}`;
    const item: SavedLaptopItem = {
      id: key,
      user_id: userId,
      laptop_id: laptop.id,
      laptop_slug: laptop.slug,
      laptop,
      saved_at: new Date().toISOString(),
      notes: notes || undefined
    };
    this.savedLaptops.set(key, item);
    return item;
  }

  public removeSavedLaptopForUser(userId: string, laptopSlug: string): boolean {
    const laptop = this.getLaptopBySlug(laptopSlug);
    if (!laptop) return false;
    const key = `saved-${userId}-${laptop.id}`;
    return this.savedLaptops.delete(key);
  }

  public isLaptopSavedByUser(userId: string, laptopSlug: string): boolean {
    const laptop = this.getLaptopBySlug(laptopSlug);
    if (!laptop) return false;
    const key = `saved-${userId}-${laptop.id}`;
    return this.savedLaptops.has(key);
  }

  // --------------------------------------------------------------------------
  // Saved Quiz Results Methods
  // --------------------------------------------------------------------------

  public getSavedQuizResultsForUser(userId: string): SavedQuizResult[] {
    const results: SavedQuizResult[] = [];
    for (const res of this.savedQuizResults.values()) {
      if (res.user_id === userId) {
        results.push(res);
      }
    }
    return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  public saveQuizResultForUser(
    userId: string,
    title: string,
    answers: QuizAnswers,
    topRecommendations: SavedRecommendationSummary[]
  ): SavedQuizResult {
    const id = `res-${crypto.randomUUID()}`;
    const record: SavedQuizResult = {
      id,
      user_id: userId,
      title: title || `${answers.course} (${answers.mainUse})`,
      created_at: new Date().toISOString(),
      answers,
      top_recommendations: topRecommendations
    };
    this.savedQuizResults.set(id, record);
    return record;
  }

  public deleteSavedQuizResultForUser(userId: string, resultId: string): boolean {
    const record = this.savedQuizResults.get(resultId);
    if (!record || record.user_id !== userId) return false;
    return this.savedQuizResults.delete(resultId);
  }


  // Laptops Queries
  public getAllLaptops(): Laptop[] {
    return Array.from(this.laptops.values());
  }

  public getLaptopBySlug(slug: string): Laptop | undefined {
    return this.laptopsBySlug.get(slug.toLowerCase().trim());
  }

  public getLaptopById(id: string): Laptop | undefined {
    return this.laptops.get(id);
  }

  public getLaptopsByFilter(filter: {
    maxPrice?: number;
    course?: string;
    brand?: string;
    categoryTag?: string;
  }): Laptop[] {
    return this.getAllLaptops().filter((lap) => {
      if (filter.maxPrice && lap.reference_price_inr && lap.reference_price_inr > filter.maxPrice) {
        return false;
      }
      if (filter.brand && lap.brand.toLowerCase() !== filter.brand.toLowerCase()) {
        return false;
      }
      return true;
    });
  }

  // Sources & Prices Queries
  public getSourcesForLaptop(laptopId: string): LaptopSource[] {
    return this.laptopSources.get(laptopId) || [];
  }

  public getPricesForLaptop(laptopId: string): LaptopPrice[] {
    return this.laptopPrices.get(laptopId) || [];
  }

  // Retailers
  public getAllowedRetailers(): Retailer[] {
    return Array.from(this.retailers.values()).filter(r => r.is_allowed);
  }

  // Session Logging
  public saveRecommendationSession(answers: QuizAnswers, topSlugs: string[]): RecommendationSession {
    const session: RecommendationSession = {
      id: `session-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
      answers,
      top_laptop_slugs: topSlugs
    };
    this.recommendationSessions.set(session.id, session);
    this.pruneMapCap(this.recommendationSessions, MAX_RECOMMENDATION_SESSIONS);
    return session;
  }

  public saveComparisonSession(slugs: string[]): ComparisonSession {
    const session: ComparisonSession = {
      id: `compare-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
      laptop_slugs: slugs
    };
    this.comparisonSessions.set(session.id, session);
    this.pruneMapCap(this.comparisonSessions, MAX_COMPARISON_SESSIONS);
    return session;
  }

  // Price Drop Alerts
  public createPriceAlert(alert: Omit<PriceAlert, 'id' | 'created_at' | 'status'>): PriceAlert {
    const newAlert: PriceAlert = {
      ...alert,
      id: `alert-${crypto.randomUUID()}`,
      created_at: new Date().toISOString(),
      status: 'active'
    };
    this.priceAlerts.set(newAlert.id, newAlert);
    this.pruneMapCap(this.priceAlerts, MAX_PRICE_ALERTS);
    return newAlert;
  }

  public getAllPriceAlerts(): PriceAlert[] {
    return Array.from(this.priceAlerts.values()).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  // Outbound Affiliate Click Event Tracker
  public recordAffiliateClick(event: Omit<AffiliateClickEvent, 'id' | 'timestamp'>): AffiliateClickEvent {
    const click: AffiliateClickEvent = {
      ...event,
      id: `clk-${crypto.randomUUID()}`,
      timestamp: new Date().toISOString()
    };
    this.affiliateClicks.unshift(click);
    if (this.affiliateClicks.length > 200) {
      this.affiliateClicks.pop();
    }
    return click;
  }

  public getAffiliateClicks(): AffiliateClickEvent[] {
    return this.affiliateClicks;
  }
}

export const db = new LaptopMatchDatabase();

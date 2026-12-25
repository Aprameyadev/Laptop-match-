import assert from 'node:assert';
import { REAL_LAPTOPS_CATALOG } from '../src/data/laptops.ts';
import { getRecommendations, calculateLaptopScore } from '../src/engine/scoring.ts';
import {
  QuizAnswersSchema,
  validateRetailerRedirect,
  ComparisonQuerySchema,
  PriceAlertSchema,
  ChatRequestSchema,
  encodeQuizAnswers,
  decodeQuizAnswers
} from '../src/engine/validation.ts';
import { getAllStudentDeals } from '../src/engine/deals.ts';
import { db } from '../src/db/store.ts';
import { QuizAnswers, Laptop } from '../src/types.ts';
import { buildLaptopMetadata, buildGuideMetadata } from '../src/utils/seo.ts';
import {
  getAffiliateOffersForLaptop,
  getAmazonAssociateTag,
  getAmazonOffer,
  getBrandDirectOffer,
  getPrimaryAffiliateOffer,
  normalizeAmazonInput,
  buildAmazonAffiliateUrl
} from '../src/engine/affiliate.ts';

console.log('--- RUNNING LAPTOPMATCH TEST SUITE ---');

// 1. Questionnaire validation
console.log('1. Testing questionnaire validation schema...');
const validQuiz: QuizAnswers = {
  course: 'Computer Science / IT',
  mainUse: 'Coding and programming',
  budget: 80000,
  gamingPreference: 'No gaming',
  portabilityPreference: 'Ultra-portable (Daily carry < 1.4kg)',
  batteryPreference: 'All-day unplugged (8+ hours)',
  priorityFactor: 'Battery & Portability',
  preferredBrands: ['Apple', 'Lenovo'],
  requiredSoftware: ['VS Code / Docker', 'Xcode (macOS required)']
};
const parsed = QuizAnswersSchema.safeParse(validQuiz);
assert.strictEqual(parsed.success, true, 'Valid quiz answers must pass validation');

const invalidQuiz = {
  course: '',
  budget: 5000 // below minimum realistic budget
};
const invalidParsed = QuizAnswersSchema.safeParse(invalidQuiz);
assert.strictEqual(invalidParsed.success, false, 'Invalid quiz must fail validation');
console.log('✓ Questionnaire validation passed.');

// 2. Budget matching tests
console.log('2. Testing budget matching...');
// Budget below all products
const lowBudgetQuiz: QuizAnswers = {
  ...validQuiz,
  budget: 25000
};
const lowBudgetResults = getRecommendations(REAL_LAPTOPS_CATALOG, lowBudgetQuiz);
assert.ok(lowBudgetResults.length > 0, 'Should return recommendations even for low budgets');
assert.ok(
  lowBudgetResults[0].warnings.some(w => w.toLowerCase().includes('budget')),
  'Should include clear warning regarding budget gap'
);

// High budget matching
const highBudgetQuiz: QuizAnswers = {
  ...validQuiz,
  budget: 150000
};
const highBudgetResults = getRecommendations(REAL_LAPTOPS_CATALOG, highBudgetQuiz);
assert.strictEqual(highBudgetResults[0].category, 'Best Match');
console.log('✓ Budget matching passed.');

// 3. Course and Software matching tests
console.log('3. Testing course and software matching...');
// Mechanical Engineering + SolidWorks
const mechQuiz: QuizAnswers = {
  course: 'Mechanical / Civil Engineering',
  mainUse: 'Engineering or CAD',
  budget: 85000,
  gamingPreference: 'No gaming',
  portabilityPreference: 'Balanced (1.4kg - 1.8kg)',
  batteryPreference: 'Normal campus day (5-7 hours)',
  priorityFactor: 'Maximum performance',
  preferredBrands: ['Lenovo', 'ASUS'],
  requiredSoftware: ['AutoCAD / SolidWorks', 'MATLAB']
};
const mechResults = getRecommendations(REAL_LAPTOPS_CATALOG, mechQuiz);
assert.ok(mechResults.length >= 2, 'Should return top matches for engineering');
// Check that Windows laptops with discrete GPUs score higher for SolidWorks than MacBooks without native SolidWorks
const macRec = mechResults.find(r => r.laptop.brand === 'Apple');
if (macRec) {
  assert.ok(
    macRec.warnings.some(w => w.includes('SolidWorks') || w.includes('AutoCAD')),
    'Apple laptops should warn about SolidWorks macOS incompatibility'
  );
}
console.log('✓ Course and Software matching passed.');

// 4. Comparison behavior tests
console.log('4. Testing comparison behavior...');
const compareValid = ComparisonQuerySchema.safeParse({ slugs: 'apple-macbook-air-m2-13,lenovo-thinkpad-e14-gen-5-amd' });
assert.strictEqual(compareValid.success, true);
assert.strictEqual(compareValid.data.slugs.length, 2);

// Test max 3 restriction
const compareExceeded = ComparisonQuerySchema.safeParse({ slugs: 'a,b,c,d' });
assert.strictEqual(compareExceeded.success, false, 'Comparison should be restricted to max 3 items');
console.log('✓ Comparison behavior passed.');

// 5. Invalid product slug & 404 test
console.log('5. Testing invalid product slug handling in DB...');
const notFound = db.getLaptopBySlug('non-existent-fake-laptop-xyz');
assert.strictEqual(notFound, undefined, 'Invalid slug must return undefined');
const realLap = db.getLaptopBySlug('apple-macbook-air-m2-13');
assert.ok(realLap !== undefined, 'Valid slug must return laptop');
console.log('✓ Slug resolution passed.');

// 6. Retailer redirect security test (Prevent open redirects)
console.log('6. Testing retailer redirect security...');
const safeRedirect = validateRetailerRedirect('https://support.apple.com/specs');
assert.strictEqual(safeRedirect.isValid, true, 'Official manufacturer domain should be allowed');

const dangerousRedirect = validateRetailerRedirect('https://malicious-scam-site.com/fake-deal');
assert.strictEqual(dangerousRedirect.isValid, false, 'Untrusted domain should be blocked');

const httpRedirect = validateRetailerRedirect('http://lenovo.com');
assert.strictEqual(httpRedirect.isValid, false, 'Insecure HTTP protocol should be blocked');
console.log('✓ Retailer redirect security passed.');

// 7. Equal scores tie-breaking test
console.log('7. Testing deterministic equal score tie-breaking...');
const mockLaptopA: Laptop = {
  ...REAL_LAPTOPS_CATALOG[0],
  id: 'test-a',
  slug: 'test-a',
  value_score: 80,
  future_proof_score: 85
};
const mockLaptopB: Laptop = {
  ...REAL_LAPTOPS_CATALOG[0],
  id: 'test-b',
  slug: 'test-b',
  value_score: 80,
  future_proof_score: 85
};
const tiedRecs = getRecommendations([mockLaptopB, mockLaptopA], validQuiz);
assert.strictEqual(tiedRecs[0].laptop.slug, 'test-a', 'Equal scores must break ties alphabetically by slug');
console.log('✓ Equal scores tie-breaking passed.');

// 8. Empty catalog test
console.log('8. Testing empty catalog handling...');
const emptyRecs = getRecommendations([], validQuiz);
assert.deepStrictEqual(emptyRecs, [], 'Empty catalog must return empty array without crashing');
console.log('✓ Empty catalog test passed.');

// 9. Laptop Detail SEO Meta Generation test
console.log('9. Testing laptop detail SEO metadata generation...');
const testLaptop = REAL_LAPTOPS_CATALOG[0];
const laptopMeta = buildLaptopMetadata(testLaptop);
assert.ok(laptopMeta.title.includes(testLaptop.brand), 'Laptop title should include brand');
assert.ok(laptopMeta.title.includes(testLaptop.model), 'Laptop title should include model');
assert.strictEqual(laptopMeta.canonicalPath, `/laptops/${testLaptop.slug}`);
assert.strictEqual(laptopMeta.ogType, 'product');
assert.ok(Array.isArray(laptopMeta.keywords) && laptopMeta.keywords.length > 0);
assert.ok(laptopMeta.jsonLd && typeof laptopMeta.jsonLd === 'object');
assert.strictEqual((laptopMeta.jsonLd as any)['@type'], 'Product');
assert.strictEqual((laptopMeta.jsonLd as any).name, `${testLaptop.brand} ${testLaptop.model}`);
assert.ok((laptopMeta.jsonLd as any).offers, 'Product Schema.org should include offers');
console.log('✓ Laptop detail SEO metadata generation passed.');

// 10. Buying Guide SEO Meta Generation test
console.log('10. Testing buying guide SEO metadata generation...');
const guideMeta = buildGuideMetadata({
  slug: 'best-laptops-for-engineering-students',
  title: 'Best Laptops for Engineering Students (2026)',
  metaDescription: 'Complete 2026 guide for mechanical, civil, electrical, and aerospace engineering students.',
  category: 'Major'
});
assert.ok(guideMeta.title.includes('Engineering Students'), 'Guide title should contain guide topic');
assert.strictEqual(guideMeta.canonicalPath, '/best-laptops-for-engineering-students');
assert.strictEqual(guideMeta.ogType, 'article');
assert.ok(guideMeta.jsonLd && typeof guideMeta.jsonLd === 'object');
assert.strictEqual((guideMeta.jsonLd as any)['@type'], 'TechArticle');
assert.strictEqual((guideMeta.jsonLd as any).headline, 'Best Laptops for Engineering Students (2026)');
console.log('✓ Buying guide SEO metadata generation passed.');

// 11. Amazon Affiliate Tag & Attribution Verification
console.log('11. Testing Amazon affiliate tag attribution and link structure...');
assert.strictEqual(getAmazonAssociateTag(), 'laptopmatch08-21', 'Default Amazon Associate tag must be laptopmatch08-21');
const testOffers = getAffiliateOffersForLaptop(testLaptop);
const amazonOffer = testOffers.find(o => o.retailer_id === 'amazon-in');
assert.ok(amazonOffer, 'Amazon offer must be generated for all laptops');
assert.ok(amazonOffer.affiliate_url.includes('tag=laptopmatch08-21'), 'Amazon affiliate URL must contain tag=laptopmatch08-21');
assert.ok(amazonOffer.affiliate_url.startsWith('https://www.amazon.in/s?'), 'Amazon URL must point to secure amazon.in search query');

// Verify Amazon is primary offer even when OEM brand store exists (e.g. Apple/Lenovo)
const primaryOffer = getPrimaryAffiliateOffer(testLaptop);
assert.strictEqual(primaryOffer?.retailer_id, 'amazon-in', 'Primary offer must prioritize Amazon India');
const directAmazonOffer = getAmazonOffer(testLaptop);
assert.strictEqual(directAmazonOffer?.retailer_id, 'amazon-in', 'getAmazonOffer must return Amazon India');
const brandOffer = getBrandDirectOffer(testLaptop);
assert.strictEqual(brandOffer?.retailer_id, 'apple-store', 'getBrandDirectOffer must return Apple Education Store for MacBook');
console.log('✓ Amazon affiliate tag attribution test passed.');

// 12. Amazon ASIN, Full URL, Short Link Normalization & Fallback
console.log('12. Testing Amazon ASIN, URL, amzn.to normalization & fallback...');
const asinNorm = normalizeAmazonInput('b0b3c57xlr', 'laptopmatch08-21');
assert.strictEqual(asinNorm.isValid, true);
assert.strictEqual(asinNorm.format, 'asin');
assert.strictEqual(asinNorm.url, 'https://www.amazon.in/dp/B0B3C57XLR?tag=laptopmatch08-21');

const urlNorm = normalizeAmazonInput('https://www.amazon.in/Apple-MacBook-Laptop-chip-13-6-inch/dp/B0B3C57XLR?th=1&tag=wrong-21', 'laptopmatch08-21');
assert.strictEqual(urlNorm.isValid, true);
assert.strictEqual(urlNorm.format, 'amazon-url');
assert.ok(urlNorm.url?.includes('tag=laptopmatch08-21'), 'Amazon URL normalizer must overwrite tag with active tag');
assert.ok(!urlNorm.url?.includes('wrong-21'), 'Old tag must be replaced');

const shortNorm = normalizeAmazonInput('https://amzn.to/3AbCdEf', 'laptopmatch08-21');
assert.strictEqual(shortNorm.isValid, true);
assert.strictEqual(shortNorm.format, 'short-url');
assert.strictEqual(shortNorm.url, 'https://amzn.to/3AbCdEf');

const badNorm = normalizeAmazonInput('https://evil.com/phish', 'laptopmatch08-21');
assert.strictEqual(badNorm.isValid, false);

const resolvedCustom = buildAmazonAffiliateUrl(testLaptop, 'B0B3C57XLR');
assert.strictEqual(resolvedCustom.isDirect, true);
assert.strictEqual(resolvedCustom.url, 'https://www.amazon.in/dp/B0B3C57XLR?tag=laptopmatch08-21');

const resolvedFallback = buildAmazonAffiliateUrl(testLaptop, '');
assert.strictEqual(resolvedFallback.isDirect, false);
assert.ok(resolvedFallback.url.startsWith('https://www.amazon.in/s?'));
assert.ok(resolvedFallback.url.includes('tag=laptopmatch08-21'));

assert.strictEqual(validateRetailerRedirect('https://amzn.to/3AbCdEf').isValid, true, 'amzn.to short links must pass allowlist');
console.log('✓ Amazon ASIN, URL, amzn.to normalization & fallback test passed.');

// 13. Deals catalog integrity test
console.log('13. Testing deals catalog slug integrity...');
const catalogSlugs = new Set(REAL_LAPTOPS_CATALOG.map(l => l.slug));
const activeDeals = getAllStudentDeals();
assert.ok(activeDeals.length > 0, 'Should return student deals matched to real catalog laptops');
for (const deal of activeDeals) {
  assert.ok(catalogSlugs.has(deal.laptop.slug), `Deal slug "${deal.laptop.slug}" must exist in REAL_LAPTOPS_CATALOG`);
}
console.log('✓ Deals catalog slug integrity passed.');

// 14. Missing reference_price_inr must not fabricate ₹70,000 fallback
console.log('14. Testing missing reference price handling in scoring...');
const unpricedLaptop: Laptop = {
  ...REAL_LAPTOPS_CATALOG[0],
  id: 'unpriced-test',
  slug: 'unpriced-test',
  reference_price_inr: undefined
};
const unpricedScore = calculateLaptopScore(unpricedLaptop, { ...validQuiz, budget: 40000 });
assert.strictEqual(unpricedScore.breakdown.budgetFit, 7, 'Missing price must use neutral 7/15 score');
assert.ok(
  unpricedScore.warnings.some(w => w.toLowerCase().includes('price unavailable') || w.toLowerCase().includes('unavailable')),
  'Missing price must include a clear warning'
);
console.log('✓ Missing reference price handling passed.');

// 15. Extreme Profile 1: ₹35K tight budget + Heavy AAA Gaming
console.log('15. Testing extreme profile: ₹35K + Heavy gaming...');
const extremeGamingQuiz: QuizAnswers = {
  course: 'Computer Science / IT',
  mainUse: 'Heavy gaming & creative',
  budget: 35000,
  gamingPreference: 'Heavy AAA gaming',
  portabilityPreference: 'Balanced (1.4kg - 1.8kg)',
  batteryPreference: 'Normal campus day (5-7 hours)',
  priorityFactor: 'Maximum performance',
  preferredBrands: [],
  requiredSoftware: []
};
const extremeGamingRecs = getRecommendations(REAL_LAPTOPS_CATALOG, extremeGamingQuiz);
assert.ok(extremeGamingRecs.length > 0, 'Must still return recommendations');
const topOverBudget = extremeGamingRecs.find(r => (r.laptop.reference_price_inr || 0) > 100000);
if (topOverBudget) {
  assert.ok(topOverBudget.scoreBreakdown.budgetFit <= 2, 'Machines >2.5x budget must receive heavy budget penalty');
}
const affordableLaptop = extremeGamingRecs.find(r => r.laptop.slug === 'acer-aspire-5-intel-core-i5-13th-gen');
const expensiveMac = extremeGamingRecs.find(r => r.laptop.slug === 'apple-macbook-air-m3-15');
if (affordableLaptop && expensiveMac) {
  assert.ok(affordableLaptop.matchPercentage > expensiveMac.matchPercentage, 'Budget-appropriate laptop must outrank ₹1.35L laptop at ₹35K budget');
}
console.log('✓ Extreme ₹35K gaming profile passed.');

// 16. Extreme Profile 2: ₹70K + Programming + Ultra-portable + All-day battery
console.log('16. Testing extreme profile: ₹70K + Programming + Ultra-portable + Battery...');
const ultrabookQuiz: QuizAnswers = {
  course: 'Computer Science / IT / Software',
  mainUse: 'Coding and programming',
  budget: 70000,
  gamingPreference: 'No gaming',
  portabilityPreference: 'Ultra-portable (Daily carry < 1.4kg)',
  batteryPreference: 'All-day unplugged (8+ hours)',
  priorityFactor: 'Battery & Portability',
  preferredBrands: [],
  requiredSoftware: ['VS Code / Docker']
};
const ultrabookRecs = getRecommendations(REAL_LAPTOPS_CATALOG, ultrabookQuiz);
const topSlug = ultrabookRecs[0].laptop.slug;
const heavyGamingRank = ultrabookRecs.findIndex(r => r.laptop.slug === 'asus-tuf-gaming-a15-ryzen-7-rtx-3050');
assert.ok(
  topSlug === 'apple-macbook-air-m2-13' || topSlug === 'asus-zenbook-14-oled-um3406' || topSlug === 'lenovo-thinkpad-e14-gen-5-amd' || topSlug === 'dell-inspiron-14-5430-intel-core-i5',
  `Expected balanced ultrabook on top for mobility coding profile, got ${topSlug}`
);
if (heavyGamingRank !== -1) {
  assert.ok(heavyGamingRank > 0, 'Heavy 2.3kg gaming laptop must not rank #1 for ultra-portable all-day battery coding');
}
console.log('✓ Extreme ultrabook coding profile passed.');

// 17. Quiz URL codec round-trip & malformed/oversized rejection
console.log('17. Testing quiz URL codec round-trip and malformed inputs...');
const encoded = encodeQuizAnswers(validQuiz);
assert.ok(encoded.length > 0, 'Encoded quiz payload must be non-empty');
const decoded = decodeQuizAnswers(encoded);
assert.deepStrictEqual(decoded, validQuiz, 'Decoded quiz answers must match original exactly');
assert.strictEqual(decodeQuizAnswers('!!!not-base64!!!'), null, 'Corrupted input must return null');
assert.strictEqual(decodeQuizAnswers('a'.repeat(5000)), null, 'Oversized payload must return null');
assert.strictEqual(decodeQuizAnswers(Buffer.from('{"course":"","budget":1}').toString('base64url')), null, 'Schema-invalid payload must return null');
console.log('✓ Quiz URL codec tests passed.');

// 18. Hardened redirect & Amazon URL validation (userinfo, ports, bare amzn.to)
console.log('18. Testing hardened redirect & Amazon URL validation...');
assert.strictEqual(validateRetailerRedirect('https://user:pass@amazon.in/dp/B0B3C57XLR').isValid, false, 'Userinfo URL must be rejected');
assert.strictEqual(validateRetailerRedirect('https://amazon.in:8443/dp/B0B3C57XLR').isValid, false, 'Non-default port must be rejected');
assert.strictEqual(validateRetailerRedirect('https://amzn.to/').isValid, false, 'Bare amzn.to URL must be rejected');
assert.strictEqual(normalizeAmazonInput('https://user:pass@www.amazon.in/dp/B0B3C57XLR', 'laptopmatch08-21').isValid, false, 'Amazon userinfo URL must be rejected');
assert.strictEqual(normalizeAmazonInput('https://www.amazon.in:8080/dp/B0B3C57XLR', 'laptopmatch08-21').isValid, false, 'Amazon non-default port must be rejected');
assert.strictEqual(normalizeAmazonInput('https://amzn.to/', 'laptopmatch08-21').isValid, false, 'Bare amzn.to short link must be rejected');
console.log('✓ Hardened redirect & Amazon URL validation passed.');

// 19. Validation schemas & honest SEO metadata
console.log('19. Testing array caps, alert/chat schemas, and honest SEO metadata...');
const oversizedBrands = QuizAnswersSchema.safeParse({
  ...validQuiz,
  preferredBrands: Array.from({ length: 25 }, (_, i) => `Brand${i}`)
});
assert.strictEqual(oversizedBrands.success, false, 'preferredBrands > 20 items must fail');

assert.strictEqual(PriceAlertSchema.safeParse({
  laptop_slug: 'apple-macbook-air-m2-13',
  target_price_inr: 75000,
  contact_type: 'email',
  contact_value: 'student@college.edu'
}).success, true);
assert.strictEqual(PriceAlertSchema.safeParse({
  laptop_slug: 'apple-macbook-air-m2-13',
  target_price_inr: -10,
  contact_type: 'email',
  contact_value: 'bad-email'
}).success, false);

assert.strictEqual(ChatRequestSchema.safeParse({ messages: [{ role: 'user', content: 'Best laptop under 60k?' }] }).success, true);
assert.strictEqual(ChatRequestSchema.safeParse({ messages: [] }).success, false);

const unpricedMeta = buildLaptopMetadata(unpricedLaptop);
assert.strictEqual((unpricedMeta.jsonLd as any).aggregateRating, undefined, 'Must not include fabricated aggregateRating');
assert.strictEqual((unpricedMeta.jsonLd as any).offers, undefined, 'Must not include hardcoded 50000 fallback price offer');
console.log('✓ Array caps, schemas, and honest SEO metadata passed.');

console.log('--- ALL 19 TEST SUITES PASSED SUCCESSFULLY ---');

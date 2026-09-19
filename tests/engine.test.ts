import assert from 'node:assert';
import { REAL_LAPTOPS_CATALOG } from '../src/data/laptops.ts';
import { getRecommendations, calculateLaptopScore } from '../src/engine/scoring.ts';
import { QuizAnswersSchema, validateRetailerRedirect, ComparisonQuerySchema } from '../src/engine/validation.ts';
import { db } from '../src/db/store.ts';
import { QuizAnswers, Laptop } from '../src/types.ts';
import { buildLaptopMetadata, buildGuideMetadata } from '../src/utils/seo.ts';
import { getAffiliateOffersForLaptop, getAmazonAssociateTag } from '../src/engine/affiliate.ts';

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
console.log('✓ Amazon affiliate tag attribution test passed.');

console.log('--- ALL 11 TEST SUITES PASSED SUCCESSFULLY ---');

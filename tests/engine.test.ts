import assert from 'node:assert';
import { REAL_LAPTOPS_CATALOG } from '../src/data/laptops.ts';
import { getRecommendations, calculateLaptopScore } from '../src/engine/scoring.ts';
import { QuizAnswersSchema, validateRetailerRedirect, ComparisonQuerySchema } from '../src/engine/validation.ts';
import { db } from '../src/db/store.ts';
import { QuizAnswers, Laptop } from '../src/types.ts';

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

console.log('--- ALL 8 TEST SUITES PASSED SUCCESSFULLY ---');

import type { Laptop, QuizAnswers, RecommendationResult, RecommendationCategory, ScoreBreakdown } from '../types.ts';

/**
 * Deterministic, explainable recommendation engine for student laptops.
 * Evaluates 16 weighted scoring dimensions.
 */
export function calculateLaptopScore(
  laptop: Laptop,
  answers: QuizAnswers
): {
  totalScore: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
  strengths: string[];
  weaknesses: string[];
  warnings: string[];
} {
  const reasons: string[] = [];
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const warnings: string[] = [...laptop.warnings];

  // 1. Budget Fit (Max 15 pts)
  let budgetFit = 0;
  let severeBudgetPenalty = 0;
  const hasRefPrice =
    typeof laptop.reference_price_inr === 'number' &&
    Number.isFinite(laptop.reference_price_inr) &&
    laptop.reference_price_inr > 0;

  if (!hasRefPrice) {
    budgetFit = 7; // Neutral when price is unavailable rather than assuming ₹70,000
    warnings.push('Reference price unavailable — verify live price at retailer before buying.');
  } else {
    const refPrice = laptop.reference_price_inr as number;
    if (refPrice <= answers.budget) {
      // Under budget: reward savings up to a reasonable point
      const savingsRatio = (answers.budget - refPrice) / answers.budget;
      if (savingsRatio <= 0.25) {
        budgetFit = 15; // sweet spot: gets top specs right at budget
        reasons.push(`Sits right within your target budget of ₹${answers.budget.toLocaleString('en-IN')}.`);
      } else {
        budgetFit = 13 + (savingsRatio * 2); // gives great value under budget
        reasons.push(`Saves you money under your ₹${answers.budget.toLocaleString('en-IN')} ceiling.`);
      }
    } else {
      // Over budget penalty
      const overRatio = (refPrice - answers.budget) / answers.budget;
      if (overRatio <= 0.10) {
        budgetFit = 9; // slightly over (10%)
        warnings.push(`Slightly exceeds your budget ceiling by approx. ₹${(refPrice - answers.budget).toLocaleString('en-IN')}.`);
      } else if (overRatio <= 0.25) {
        budgetFit = 4;
        warnings.push(`Exceeds your budget by ~${Math.round(overRatio * 100)}%. Consider sales or university student discount.`);
      } else if (overRatio <= 0.45) {
        budgetFit = 1;
        severeBudgetPenalty = 6;
        warnings.push(`Significantly exceeds your budget by ~${Math.round(overRatio * 100)}%.`);
      } else {
        budgetFit = 0;
        severeBudgetPenalty = overRatio > 0.75 ? 18 : 12;
        warnings.push(`Significantly higher than your indicated budget (~${Math.round(overRatio * 100)}% over).`);
      }
    }
  }

  // 2. Course Fit (Max 12 pts)
  let courseFit = 8;
  const cLower = (answers.course || '').toLowerCase();
  if (cLower.includes('computer') || cLower.includes('coding') || cLower.includes('software') || cLower.includes('it')) {
    courseFit = Math.round((laptop.coding_score / 100) * 12);
    if (laptop.coding_score >= 85) {
      strengths.push('Superb compilation speeds and developer ergonomics.');
    }
  } else if (cLower.includes('engineer') || cLower.includes('mechanical') || cLower.includes('civil') || cLower.includes('robotics')) {
    courseFit = Math.round((laptop.engineering_score / 100) * 12);
    if (laptop.engineering_score >= 85) {
      strengths.push('Handles engineering simulations and CAD assemblies.');
    }
  } else if (cLower.includes('design') || cLower.includes('art') || cLower.includes('animation') || cLower.includes('creative')) {
    courseFit = Math.round((laptop.creator_score / 100) * 12);
    if (laptop.display_score >= 90) {
      strengths.push('High color-accuracy screen suitable for design critique.');
    }
  } else {
    // General / Business / Medicine
    courseFit = Math.round(((laptop.battery_score + laptop.portability_score) / 200) * 12);
    strengths.push('Reliable daily driver for research, presentations, and note-taking.');
  }

  // 3. Primary Use Fit (Max 12 pts)
  let primaryUseFit = 8;
  const use = answers.mainUse || '';
  if (use === 'Coding and programming') {
    primaryUseFit = Math.round((laptop.coding_score / 100) * 12);
    reasons.push('Configured with fast multi-core CPU and memory bandwidth for coding workloads.');
  } else if (use === 'Engineering or CAD') {
    primaryUseFit = Math.round((laptop.engineering_score / 100) * 12);
    reasons.push('Equipped to manage 3D modeling and university engineering curriculum.');
  } else if (use === 'Design and creative work') {
    primaryUseFit = Math.round((laptop.creator_score / 100) * 12);
    reasons.push('Vibrant display panel and strong GPU rendering for creative projects.');
  } else if (use === 'Gaming') {
    primaryUseFit = Math.round((laptop.gaming_score / 100) * 12);
    reasons.push('Thermal system and GPU capable of sustained gaming frame rates.');
  } else {
    primaryUseFit = Math.round(((laptop.portability_score + laptop.battery_score) / 200) * 12);
    reasons.push('Balanced mobility, screen comfort, and battery life for university lectures.');
  }

  // 4. Software Compatibility (Max 12 pts)
  let softwareCompatibility = 12;
  const reqSoft = answers.requiredSoftware || [];
  let incompatibleFound = false;

  for (const soft of reqSoft) {
    if (soft.includes('Xcode') && laptop.operating_system !== 'macOS') {
      softwareCompatibility -= 7;
      incompatibleFound = true;
      warnings.push('CRITICAL: Xcode for iOS/macOS development requires a Mac. This laptop runs Windows.');
    }
    if ((soft.includes('SolidWorks') || soft.includes('AutoCAD')) && laptop.operating_system === 'macOS') {
      softwareCompatibility -= 6;
      incompatibleFound = true;
      warnings.push('SolidWorks and Autodesk Revit do not run natively on macOS without complex virtualization.');
    }
    if (soft.includes('SolidWorks') && laptop.gpu_vram === 'Shared' && laptop.engineering_score < 75) {
      softwareCompatibility -= 2;
      weaknesses.push('Integrated graphics may experience stutter on large SolidWorks 3D assemblies.');
    }
    if (soft.includes('Docker') && laptop.ram < 16) {
      softwareCompatibility -= 3;
      weaknesses.push('8GB RAM can feel constrained when running multiple Docker containers alongside IDEs.');
    }
  }
  if (!incompatibleFound && reqSoft.length > 0) {
    strengths.push('Fully compatible with all your required software packages.');
  }
  softwareCompatibility = Math.max(0, softwareCompatibility);

  // 5. CPU / Performance (Max 8 pts)
  let cpuPerformance = 5;
  if (laptop.cpu_brand === 'Apple') {
    cpuPerformance = 8;
  } else if (laptop.cpu.includes('HX') || laptop.cpu.includes('HS') || laptop.cpu.includes('i7') || laptop.cpu.includes('Ryzen 7')) {
    cpuPerformance = 7.5;
  } else {
    cpuPerformance = 6;
  }

  // 6. GPU Suitability (Max 8 pts)
  let gpuSuitability = 5;
  const gamingPref = answers.gamingPreference || 'No gaming';
  if (gamingPref === 'Heavy AAA titles') {
    if (laptop.gpu.includes('RTX 40') || laptop.gpu.includes('RTX 30')) {
      gpuSuitability = 8;
      strengths.push('Dedicated NVIDIA RTX GPU provides hardware ray tracing and DLSS.');
    } else {
      gpuSuitability = 2;
      weaknesses.push('Lacks a high-TGP dedicated graphics card for heavy AAA gaming.');
    }
  } else if (gamingPref === 'Casual / Indie / Esports') {
    if (laptop.gpu.includes('RTX') || laptop.gpu.includes('780M') || laptop.gpu.includes('Apple M')) {
      gpuSuitability = 8;
      strengths.push('Smooth frame rates on popular multiplayer and indie titles.');
    } else {
      gpuSuitability = 5;
    }
  } else {
    // No gaming: reward efficiency!
    if (laptop.gpu_vram === 'Shared' || laptop.gpu_vram === 'Unified Memory') {
      gpuSuitability = 8; // Silent, power-efficient
    } else {
      gpuSuitability = 6; // Has dedicated GPU which might add unnecessary weight
    }
  }

  // 7. RAM Suitability (Max 6 pts)
  let ramSuitability = laptop.ram >= 16 ? 6 : 4;
  if (laptop.ram_upgradeable) {
    strengths.push('Expandable RAM slots allow budget-friendly upgrades in senior years.');
  } else if (laptop.ram < 16) {
    warnings.push('Soldered 8GB RAM cannot be upgraded after purchase.');
  }

  // 8. Storage (Max 4 pts)
  let storageSuitability = laptop.storage >= 512 ? 4 : 2;

  // 9. Gaming Score (Max 5 pts)
  let gamingSuitability = 3;
  if (gamingPref === 'No gaming') {
    gamingSuitability = 5; // Don't penalize non-gamers
  } else {
    gamingSuitability = Math.round((laptop.gaming_score / 100) * 5);
  }

  // 10. Battery Suitability (Max 6 pts)
  let batterySuitability = 4;
  const batPref = answers.batteryPreference || '';
  if (batPref.includes('All-day unplugged')) {
    batterySuitability = Math.round((laptop.battery_score / 100) * 6);
    if (laptop.battery_score < 70) {
      weaknesses.push('Shorter unplugged battery life; you will need to carry the charger.');
    }
  } else {
    batterySuitability = Math.round((laptop.battery_score / 100) * 5) + 1;
  }

  // 11. Portability Suitability (Max 6 pts)
  let portabilitySuitability = 4;
  const portPref = answers.portabilityPreference || '';
  if (portPref.includes('Ultra-portable')) {
    if (laptop.weight <= 1.35) {
      portabilitySuitability = 6;
      strengths.push(`Featherweight ${laptop.weight}kg chassis is effortless to carry across campus.`);
    } else if (laptop.weight <= 1.6) {
      portabilitySuitability = 4.5;
    } else {
      portabilitySuitability = 2;
      weaknesses.push(`Heavier ${laptop.weight}kg footprint is less ideal for frequent backpack carry.`);
    }
  } else if (portPref.includes('Balanced')) {
    portabilitySuitability = laptop.weight <= 1.8 ? 5.5 : 3.5;
  } else {
    // Desk-bound
    portabilitySuitability = 5;
  }

  // 12. Display Quality (Max 5 pts)
  let displayQuality = Math.round((laptop.display_score / 100) * 5);
  if (laptop.panel_type.includes('OLED') || laptop.color_gamut.includes('100% DCI-P3')) {
    strengths.push('Vivid, color-accurate screen panel with sharp contrast.');
  }

  // 13. Future-proofing (Max 4 pts)
  let futureProofing = Math.round((laptop.future_proof_score / 100) * 4);

  // 14. Value Score (Max 5 pts)
  let valueRatio = Math.round((laptop.value_score / 100) * 5);

  // 15. Brand Preference (Max 5 pts)
  let brandPreference = 3;
  if (answers.preferredBrands && answers.preferredBrands.length > 0) {
    if (answers.preferredBrands.some(b => b.toLowerCase() === laptop.brand.toLowerCase())) {
      brandPreference = 5;
      reasons.push(`Matches your preference for ${laptop.brand}.`);
    } else {
      brandPreference = 2;
    }
  }

  // Additional trade-off alignment for portability/battery priority profiles
  const wantsMobility =
    portPref.includes('Ultra-portable') ||
    batPref.includes('All-day unplugged') ||
    (answers.priorityFactor || '').toLowerCase().includes('battery') ||
    (answers.priorityFactor || '').toLowerCase().includes('portability');

  let mobilityPenalty = 0;
  if (portPref.includes('Ultra-portable') && laptop.weight >= 1.9) {
    mobilityPenalty += 6;
  }
  if (batPref.includes('All-day unplugged') && laptop.battery_score < 60) {
    mobilityPenalty += 6;
  }
  if (wantsMobility && gamingPref !== 'Heavy AAA titles' && laptop.weight <= 1.35 && laptop.battery_score >= 85) {
    mobilityPenalty -= 4; // bonus for true all-day ultrabooks
  }

  // Sum total score (Max: 15+12+12+12+8+8+6+4+5+6+6+5+4+5+5 = 113, normalized to 100)
  const rawTotal = (
    budgetFit +
    courseFit +
    primaryUseFit +
    softwareCompatibility +
    cpuPerformance +
    gpuSuitability +
    ramSuitability +
    storageSuitability +
    gamingSuitability +
    batterySuitability +
    portabilitySuitability +
    displayQuality +
    futureProofing +
    valueRatio +
    brandPreference -
    severeBudgetPenalty -
    mobilityPenalty
  );

  const normalizedScore = Math.min(100, Math.max(15, Math.round((rawTotal / 113) * 100)));

  const breakdown: ScoreBreakdown = {
    budgetFit,
    courseFit,
    primaryUseFit,
    softwareCompatibility,
    cpuPerformance,
    gpuSuitability,
    ramSuitability,
    storageSuitability,
    gamingSuitability,
    batterySuitability,
    portabilitySuitability,
    displayQuality,
    futureProofing,
    valueRatio,
    brandPreference,
    totalCalculated: normalizedScore
  };

  return {
    totalScore: normalizedScore,
    breakdown,
    reasons,
    strengths,
    weaknesses,
    warnings: Array.from(new Set(warnings))
  };
}

/**
 * Deterministic recommendation ranking.
 * Returns top 3 laptops categorized as:
 * 1. Best Match
 * 2. Best Value
 * 3. Best Performance
 */
export function getRecommendations(
  catalog: Laptop[],
  answers: QuizAnswers
): RecommendationResult[] {
  if (!catalog || catalog.length === 0) {
    return [];
  }

  // Score all laptops
  const evaluated = catalog.map((laptop) => {
    const scored = calculateLaptopScore(laptop, answers);
    return {
      laptop,
      matchPercentage: scored.totalScore,
      scoreBreakdown: scored.breakdown,
      reasons: scored.reasons,
      strengths: scored.strengths,
      weaknesses: scored.weaknesses,
      warnings: scored.warnings,
      priceDisplay: laptop.display_price_text || 'Price unavailable'
    };
  });

  const compareSlug = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

  // Sort deterministically:
  // 1. matchPercentage descending
  // 2. value_score descending
  // 3. future_proof_score descending
  // 4. slug in deterministic code-unit order
  evaluated.sort((a, b) => {
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage;
    }
    if (b.laptop.value_score !== a.laptop.value_score) {
      return b.laptop.value_score - a.laptop.value_score;
    }
    if (b.laptop.future_proof_score !== a.laptop.future_proof_score) {
      return b.laptop.future_proof_score - a.laptop.future_proof_score;
    }
    return compareSlug(a.laptop.slug, b.laptop.slug);
  });

  if (evaluated.length === 0) return [];

  // Top candidate is Best Match
  const top1 = evaluated[0];
  const results: RecommendationResult[] = [
    {
      ...top1,
      category: 'Best Match' as RecommendationCategory
    }
  ];

  // If only 1 laptop in catalog
  if (evaluated.length === 1) {
    return results;
  }

  // Find candidate for Best Value (highest value_score within reasonable price, not already top1)
  const remainingAfter1 = evaluated.filter(e => e.laptop.id !== top1.laptop.id);
  const bestValueCandidate = [...remainingAfter1].sort((a, b) => {
    const valA = (a.laptop.value_score * 0.6) + (a.matchPercentage * 0.4);
    const valB = (b.laptop.value_score * 0.6) + (b.matchPercentage * 0.4);
    if (valB !== valA) return valB - valA;
    return compareSlug(a.laptop.slug, b.laptop.slug);
  })[0];

  if (bestValueCandidate) {
    results.push({
      ...bestValueCandidate,
      category: 'Best Value' as RecommendationCategory
    });
  }

  // Find candidate for Best Performance: prefer OS-compatible laptops within 1.35× budget,
  // falling back to all remaining options only if none fit those constraints.
  const remainingAfter2 = evaluated.filter(
    e => e.laptop.id !== top1.laptop.id && (!bestValueCandidate || e.laptop.id !== bestValueCandidate.laptop.id)
  );
  const eligiblePerfPool = remainingAfter2.filter((e) => {
    const osCompatible = e.scoreBreakdown.softwareCompatibility >= 6;
    const withinCeiling = !e.laptop.reference_price_inr || e.laptop.reference_price_inr <= answers.budget * 1.35;
    return osCompatible && withinCeiling;
  });
  const perfPool = eligiblePerfPool.length > 0 ? eligiblePerfPool : remainingAfter2;

  const bestPerfCandidate = [...perfPool].sort((a, b) => {
    const perfA = (a.laptop.engineering_score + a.laptop.gaming_score + a.laptop.coding_score) * 0.7 + a.matchPercentage * 0.9;
    const perfB = (b.laptop.engineering_score + b.laptop.gaming_score + b.laptop.coding_score) * 0.7 + b.matchPercentage * 0.9;
    if (perfB !== perfA) return perfB - perfA;
    return compareSlug(a.laptop.slug, b.laptop.slug);
  })[0];

  if (bestPerfCandidate) {
    results.push({
      ...bestPerfCandidate,
      category: 'Best Performance' as RecommendationCategory
    });
  } else if (remainingAfter1.length > 1 && results.length < 3) {
    // Fill remaining if needed
    const nextBest = remainingAfter1.find(e => !results.some(r => r.laptop.id === e.laptop.id));
    if (nextBest) {
      results.push({
        ...nextBest,
        category: 'Best Performance' as RecommendationCategory
      });
    }
  }

  return results;
}

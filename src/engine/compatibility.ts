import { Laptop } from '../types.ts';

export interface SoftwareProfile {
  id: string;
  name: string;
  category: 'Engineering / CAD' | 'Coding / DevOps' | '3D & Creative' | 'Data Science / Math';
  minRamGb: number;
  recommendedRamGb: number;
  requiresDedicatedGpu: boolean;
  minVramGb: number;
  cpuIntensity: 'Low' | 'Moderate' | 'High' | 'Very High';
  supportedOS: Array<'Windows' | 'macOS' | 'Linux'>;
  whySpecsMatter: string;
  underpoweredSymptoms: string;
  tips: string[];
}

export const SOFTWARE_CATALOG: SoftwareProfile[] = [
  {
    id: 'solidworks',
    name: 'SolidWorks (CAD / Simulation)',
    category: 'Engineering / CAD',
    minRamGb: 16,
    recommendedRamGb: 32,
    requiresDedicatedGpu: true,
    minVramGb: 4,
    cpuIntensity: 'Very High',
    supportedOS: ['Windows'],
    whySpecsMatter: 'SolidWorks rebuilds parametric 3D models using single-thread CPU speed and relies on dedicated GPU OpenGL acceleration for fluid rotation of assemblies.',
    underpoweredSymptoms: 'Viewport stuttering, freezing during 50+ part assembly loads, and crash-on-render with integrated graphics.',
    tips: ['Does NOT run natively on macOS. Windows with dedicated NVIDIA RTX/AMD GPU is required.']
  },
  {
    id: 'autocad',
    name: 'AutoCAD & Civil 3D',
    category: 'Engineering / CAD',
    minRamGb: 8,
    recommendedRamGb: 16,
    requiresDedicatedGpu: false,
    minVramGb: 2,
    cpuIntensity: 'Moderate',
    supportedOS: ['Windows', 'macOS'],
    whySpecsMatter: '2D drafting requires high clock speed single-core CPU; 3D isometric civil models require 4GB+ dedicated VRAM and 16GB RAM.',
    underpoweredSymptoms: 'Cursor drag lag, slow drawing regenerations (REGEN command), and out-of-memory errors on large site layouts.',
    tips: ['AutoCAD for Mac exists, but has fewer plugins and command shortcuts than the standard Windows version used in college labs.']
  },
  {
    id: 'ansys',
    name: 'ANSYS Mechanical & Fluent (FEA/CFD)',
    category: 'Engineering / CAD',
    minRamGb: 16,
    recommendedRamGb: 32,
    requiresDedicatedGpu: true,
    minVramGb: 4,
    cpuIntensity: 'Very High',
    supportedOS: ['Windows', 'Linux'],
    whySpecsMatter: 'Finite element mesh solving fills all available RAM matrices immediately and leverages all CPU cores for parallel PDE solving.',
    underpoweredSymptoms: 'Hours-long simulation mesh computation, thermal overheating, and hard OS crashes when matrices exceed physical RAM.',
    tips: ['Ensure laptop has good thermal heatpipes; ANSYS keeps CPU pinned at 100% load for extended runs.']
  },
  {
    id: 'docker',
    name: 'Docker Desktop & Kubernetes',
    category: 'Coding / DevOps',
    minRamGb: 16,
    recommendedRamGb: 16,
    requiresDedicatedGpu: false,
    minVramGb: 0,
    cpuIntensity: 'High',
    supportedOS: ['Windows', 'macOS', 'Linux'],
    whySpecsMatter: 'Docker runs containers in a virtualized lightweight hypervisor (WSL2 on Windows), which reserves 4GB to 8GB of system RAM on startup.',
    underpoweredSymptoms: 'On an 8GB laptop, booting Docker causes the entire operating system to freeze due to heavy SSD swapping.',
    tips: ['16GB RAM is the absolute minimum standard for modern backend or microservices computer science coursework.']
  },
  {
    id: 'android-studio',
    name: 'Android Studio & Gradle Build',
    category: 'Coding / DevOps',
    minRamGb: 16,
    recommendedRamGb: 16,
    requiresDedicatedGpu: false,
    minVramGb: 0,
    cpuIntensity: 'High',
    supportedOS: ['Windows', 'macOS', 'Linux'],
    whySpecsMatter: 'The Android virtual device emulator runs a complete ARM/x86 Android OS in memory while Gradle compiles Java/Kotlin in the background.',
    underpoweredSymptoms: 'Gradle builds taking 4-8 minutes; stuttering emulator frames; sluggish code completion.',
    tips: ['Fast NVMe SSD read/write speeds significantly reduce indexing and build times.']
  },
  {
    id: 'vscode-web',
    name: 'VS Code, Python, Node.js & Web Dev',
    category: 'Coding / DevOps',
    minRamGb: 8,
    recommendedRamGb: 16,
    requiresDedicatedGpu: false,
    minVramGb: 0,
    cpuIntensity: 'Low',
    supportedOS: ['Windows', 'macOS', 'Linux'],
    whySpecsMatter: 'Lightweight text editing and scripting run comfortably on almost any modern laptop with at least 8GB RAM.',
    underpoweredSymptoms: 'Only slows down when running large datasets in Jupyter notebooks or hundreds of Chrome tabs simultaneously.',
    tips: ['Great battery life and a comfortable keyboard are more important here than raw gaming power.']
  },
  {
    id: 'blender',
    name: 'Blender 3D & Maya',
    category: '3D & Creative',
    minRamGb: 16,
    recommendedRamGb: 32,
    requiresDedicatedGpu: true,
    minVramGb: 6,
    cpuIntensity: 'Very High',
    supportedOS: ['Windows', 'macOS', 'Linux'],
    whySpecsMatter: 'Raytracing rendering relies directly on GPU hardware cores (NVIDIA OptiX / CUDA or Apple Metal) and fast VRAM geometry caching.',
    underpoweredSymptoms: 'Instant crash on viewport shading in Cycles; 20-30 minute render times per single frame on integrated graphics.',
    tips: ['Laptops with NVIDIA RTX GPUs (RTX 3050 6GB or RTX 4050/4060) offer the best price-to-render speed in Blender.']
  },
  {
    id: 'premiere-pro',
    name: 'Adobe Premiere Pro & After Effects',
    category: '3D & Creative',
    minRamGb: 16,
    recommendedRamGb: 32,
    requiresDedicatedGpu: true,
    minVramGb: 4,
    cpuIntensity: 'High',
    supportedOS: ['Windows', 'macOS'],
    whySpecsMatter: 'Timeline scrubbing uses GPU hardware video decoders (NVENC/QuickSync); After Effects caches every frame in RAM.',
    underpoweredSymptoms: 'Dropped frames during 4K preview playback; long export delays; After Effects running out of RAM cache after 5 seconds of footage.',
    tips: ['A display with 100% sRGB or 100% DCI-P3 color gamut is essential to avoid washed-out colors on YouTube and client screens.']
  },
  {
    id: 'matlab',
    name: 'MATLAB & Simulink',
    category: 'Data Science / Math',
    minRamGb: 8,
    recommendedRamGb: 16,
    requiresDedicatedGpu: false,
    minVramGb: 0,
    cpuIntensity: 'Moderate',
    supportedOS: ['Windows', 'macOS', 'Linux'],
    whySpecsMatter: 'Heavy matrix calculations and control systems benefit from strong CPU IPC and vector instructions (AVX2/AVX-512).',
    underpoweredSymptoms: 'Extended calculation times on ODE solvers and large dataset linear algebra operations.',
    tips: ['Runs smoothly on Apple Silicon (M-series native version) as well as Intel Core and AMD Ryzen processors.']
  },
  {
    id: 'revit',
    name: 'Autodesk Revit & Lumion (BIM)',
    category: 'Engineering / CAD',
    minRamGb: 16,
    recommendedRamGb: 32,
    requiresDedicatedGpu: true,
    minVramGb: 6,
    cpuIntensity: 'Very High',
    supportedOS: ['Windows'],
    whySpecsMatter: 'Building Information Modeling handles millions of polygon coordinates with real-time architectural lighting.',
    underpoweredSymptoms: 'Inability to open 100MB+ university floor plan models without freezing.',
    tips: ['Windows only. Dedicated GPU with minimum 6GB VRAM strongly recommended.']
  },
  {
    id: 'xcode',
    name: 'Apple Xcode (iOS & macOS Apps)',
    category: 'Coding / DevOps',
    minRamGb: 16,
    recommendedRamGb: 16,
    requiresDedicatedGpu: false,
    minVramGb: 0,
    cpuIntensity: 'High',
    supportedOS: ['macOS'],
    whySpecsMatter: 'Apple’s official SDK and compiler strictly require macOS. It cannot run on Windows or standard Linux laptops.',
    underpoweredSymptoms: 'Strictly incompatible on non-Apple hardware.',
    tips: ['Mandatory for iOS, iPadOS, watchOS, and macOS development in college.']
  }
];

export interface CompatibilityEvaluation {
  software: SoftwareProfile;
  status: 'optimal' | 'good' | 'marginal' | 'incompatible';
  grade: 'A+' | 'A' | 'B' | 'C' | 'F';
  score: number; // 0 - 100
  verdictHeadline: string;
  bottlenecks: string[];
  strengths: string[];
  recommendationNote: string;
}

export interface OverallLaptopSoftwareReport {
  laptop: Laptop;
  overallGrade: 'A+' | 'A' | 'B' | 'C' | 'F';
  overallScore: number;
  evaluations: CompatibilityEvaluation[];
  compatibleCount: number;
  marginalCount: number;
  incompatibleCount: number;
  keyTakeaway: string;
}

export function evaluateLaptopForSoftware(
  laptop: Laptop,
  softwareList: SoftwareProfile[]
): OverallLaptopSoftwareReport {
  const evaluations: CompatibilityEvaluation[] = softwareList.map(sw => {
    const bottlenecks: string[] = [];
    const strengths: string[] = [];
    let score = 100;

    // 1. Operating System Compatibility (Hard Blocker)
    const isMac = laptop.operating_system.toLowerCase().includes('mac');
    const isWindows = laptop.operating_system.toLowerCase().includes('win');
    
    let osSupported = false;
    if (isMac && sw.supportedOS.includes('macOS')) osSupported = true;
    if (isWindows && sw.supportedOS.includes('Windows')) osSupported = true;

    if (!osSupported) {
      return {
        software: sw,
        status: 'incompatible',
        grade: 'F',
        score: 10,
        verdictHeadline: `Operating System Mismatch: Needs ${sw.supportedOS.join(' / ')}`,
        bottlenecks: [`${sw.name} does not run natively on ${laptop.operating_system}.`],
        strengths: [],
        recommendationNote: `If this software is mandatory for your college curriculum, choose a compatible ${sw.supportedOS[0]} laptop.`
      };
    }

    // 2. RAM Evaluation
    if (laptop.ram < sw.minRamGb) {
      score -= 40;
      bottlenecks.push(`Insufficient RAM: Has ${laptop.ram}GB, but ${sw.name} strictly requires minimum ${sw.minRamGb}GB.`);
    } else if (laptop.ram < sw.recommendedRamGb) {
      score -= 15;
      bottlenecks.push(`Adequate RAM (${laptop.ram}GB), but heavy projects perform better with ${sw.recommendedRamGb}GB.`);
    } else {
      strengths.push(`Abundant RAM: ${laptop.ram}GB easily meets recommended ${sw.recommendedRamGb}GB requirement.`);
    }

    // 3. GPU & VRAM Evaluation
    const hasDedicatedGpu = laptop.gpu.toLowerCase().includes('rtx') || 
                           laptop.gpu.toLowerCase().includes('gtx') || 
                           laptop.gpu.toLowerCase().includes('radeon rx') ||
                           laptop.gpu.toLowerCase().includes('arc');
    
    const isAppleSilicon = laptop.cpu_brand === 'Apple';

    if (sw.requiresDedicatedGpu) {
      if (hasDedicatedGpu || isAppleSilicon) {
        strengths.push(`GPU Ready: ${laptop.gpu} provides hardware viewport rendering acceleration.`);
      } else {
        score -= 35;
        bottlenecks.push(`Missing Discrete GPU: Uses integrated graphics. 3D modeling and rendering will experience viewport stutter.`);
      }
    } else {
      strengths.push('CPU / Integrated graphics are fully sufficient for this software.');
    }

    // 4. CPU & Thermals
    if (sw.cpuIntensity === 'Very High' && laptop.weight < 1.3 && !isAppleSilicon) {
      score -= 10;
      bottlenecks.push('Thin & light thermal chassis may throttle sustained multi-minute compute tasks.');
    }

    score = Math.max(10, Math.min(100, score));

    let status: 'optimal' | 'good' | 'marginal' | 'incompatible' = 'optimal';
    let grade: 'A+' | 'A' | 'B' | 'C' | 'F' = 'A+';
    let verdictHeadline = 'Flawless Academic Performance';

    if (score >= 90) {
      status = 'optimal';
      grade = 'A+';
      verdictHeadline = 'Runs Smoothly without Compromise';
    } else if (score >= 75) {
      status = 'good';
      grade = 'A';
      verdictHeadline = 'Runs Well for Coursework & Labs';
    } else if (score >= 55) {
      status = 'marginal';
      grade = 'B';
      verdictHeadline = 'Runs with Mild Thermal or RAM Constraints';
    } else if (score >= 40) {
      status = 'marginal';
      grade = 'C';
      verdictHeadline = 'Underpowered — Expect Stutters & Slowdowns';
    } else {
      status = 'incompatible';
      grade = 'F';
      verdictHeadline = 'Incompatible or Severe Bottlenecks';
    }

    return {
      software: sw,
      status,
      grade,
      score,
      verdictHeadline,
      bottlenecks,
      strengths,
      recommendationNote: bottlenecks.length === 0 
        ? 'Fully certified for all 4 years of college lab submissions.'
        : bottlenecks[0]
    };
  });

  const totalScore = Math.round(
    evaluations.reduce((acc, curr) => acc + curr.score, 0) / (evaluations.length || 1)
  );

  let overallGrade: 'A+' | 'A' | 'B' | 'C' | 'F' = 'A+';
  if (totalScore >= 90) overallGrade = 'A+';
  else if (totalScore >= 75) overallGrade = 'A';
  else if (totalScore >= 55) overallGrade = 'B';
  else if (totalScore >= 40) overallGrade = 'C';
  else overallGrade = 'F';

  const compatibleCount = evaluations.filter(e => e.status === 'optimal' || e.status === 'good').length;
  const marginalCount = evaluations.filter(e => e.status === 'marginal').length;
  const incompatibleCount = evaluations.filter(e => e.status === 'incompatible').length;

  let keyTakeaway = '';
  if (incompatibleCount > 0) {
    keyTakeaway = `Caution: Has ${incompatibleCount} incompatible software package(s). Check OS and GPU requirements before purchase.`;
  } else if (marginalCount > 0) {
    keyTakeaway = `Solid machine for most coursework, but will push thermals/RAM on ${marginalCount} heavy software tool(s).`;
  } else {
    keyTakeaway = `Certified Academic Pick: Handles your entire software suite smoothly across 4 years.`;
  }

  return {
    laptop,
    overallGrade,
    overallScore: totalScore,
    evaluations,
    compatibleCount,
    marginalCount,
    incompatibleCount,
    keyTakeaway
  };
}

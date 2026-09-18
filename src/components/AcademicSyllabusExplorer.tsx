import React, { useState } from 'react';
import { Link } from '../router.tsx';
import {
  GraduationCap,
  Cpu,
  Layers,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Terminal,
  Compass,
  FileCode,
  HardDrive,
  Laptop
} from 'lucide-react';

interface AcademicBranch {
  id: string;
  name: string;
  shortName: string;
  badge: string;
  badgeColor: string;
  degreeFocus: string;
  softwareStack: string[];
  osRequirement: {
    status: 'Windows Required' | 'macOS / Linux Preferred' | 'Platform Agnostic' | 'Windows Recommended';
    explanation: string;
  };
  minimumSpec: {
    cpu: string;
    ram: string;
    gpu: string;
    storage: string;
  };
  recommendedTarget: {
    cpu: string;
    ram: string;
    gpu: string;
    battery: string;
  };
  fatalTrap: {
    title: string;
    description: string;
  };
  certifiedModels: {
    name: string;
    priceTier: string;
    slug: string;
  }[];
}

const BRANCHES: AcademicBranch[] = [
  {
    id: 'mechanical',
    name: 'Mechanical, Aerospace & Automotive',
    shortName: 'Mechanical CAD',
    badge: 'Heavy 3D & FEA',
    badgeColor: 'bg-amber-50 text-amber-900 border-amber-200',
    degreeFocus: '3D assembly modeling, thermal and stress finite element simulation (FEA), kinematic dynamics, and CNC code generation.',
    softwareStack: ['SolidWorks', 'ANSYS Workbench', 'AutoCAD', 'MATLAB / Simulink', 'CATIA', 'Fusion 360'],
    osRequirement: {
      status: 'Windows Required',
      explanation: 'SolidWorks, ANSYS, and university CAD lab exam environments do NOT support native macOS. Do not purchase Apple Silicon if your university uses SolidWorks for grading.'
    },
    minimumSpec: {
      cpu: 'Intel Core i5 (12th Gen+) or AMD Ryzen 5 (5000+ Series)',
      ram: '16GB DDR4/DDR5 (Upgradeability recommended)',
      gpu: 'Dedicated 4GB NVIDIA RTX 2050 / 3050 (OpenGL accelerated)',
      storage: '512GB NVMe PCIe SSD'
    },
    recommendedTarget: {
      cpu: 'Intel Core i7 / AMD Ryzen 7 (H-Series, 8+ physical cores)',
      ram: '16GB or 32GB Dual-Channel DDR5',
      gpu: 'NVIDIA GeForce RTX 4050 / 4060 (6GB+ GDDR6 VRAM)',
      battery: 'Dual cooling fans + 60Wh+ battery capacity'
    },
    fatalTrap: {
      title: 'The "Thin Ultrabook Without GPU" Trap',
      description: 'Buying a slim laptop with integrated Intel Iris Xe graphics. While it boots SolidWorks, opening an assembly with 150+ parts drops viewport frame rate to 3 FPS, causing severe freezes during lab tests.'
    },
    certifiedModels: [
      { name: 'ASUS TUF Gaming A15', priceTier: 'Under ₹70,000', slug: 'asus-tuf-gaming-a15' },
      { name: 'Lenovo Legion 5i Pro', priceTier: 'Mid-Premium', slug: 'lenovo-legion-5-pro' },
      { name: 'Dell G15 Gaming', priceTier: 'Budget CAD', slug: 'dell-g15-5530' }
    ]
  },
  {
    id: 'computer-science',
    name: 'Computer Science, Software & AI',
    shortName: 'CS & Docker',
    badge: 'Containers & Compilers',
    badgeColor: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    degreeFocus: 'Full-stack engineering, microservice virtualization (Docker/Kubernetes), localized LLM inference, Linux terminal workflows, and continuous integration.',
    softwareStack: ['Docker Desktop', 'VS Code / JetBrains', 'Git & Bash', 'Python / PyTorch', 'Node.js', 'PostgreSQL'],
    osRequirement: {
      status: 'macOS / Linux Preferred',
      explanation: 'macOS (POSIX-compliant) and native Linux provide superior native terminal performance and zero WSL2 memory overhead for development containers.'
    },
    minimumSpec: {
      cpu: 'Intel Core i5 (13th Gen) / AMD Ryzen 5 7000 / Apple M2',
      ram: '16GB RAM (Strict minimum; 8GB causes severe swap lag)',
      gpu: 'Integrated GPU sufficient (Unless local PyTorch training needed)',
      storage: '512GB Fast PCIe 4.0 SSD'
    },
    recommendedTarget: {
      cpu: 'Apple Silicon M2/M3 or AMD Ryzen 7 7840HS / 8845HS',
      ram: '24GB or 32GB Unified / DDR5 RAM',
      gpu: 'Apple 10-core GPU or RTX 4060 (for CUDA deep learning)',
      battery: '12+ hours real unplugged lecture battery life'
    },
    fatalTrap: {
      title: 'The "8GB Soldered Memory" Trap',
      description: 'Buying an 8GB laptop because it feels fast out of the box. Running Docker Desktop (4GB), IntelliJ IDEA (2.5GB), and 15 Chrome tabs with docs immediately triggers virtual memory thrashing, locking up the machine.'
    },
    certifiedModels: [
      { name: 'Apple MacBook Air 13-inch (M2, 16GB)', priceTier: 'Under ₹95,000', slug: 'apple-macbook-air-m2' },
      { name: 'Lenovo IdeaPad Slim 5 AMD', priceTier: 'Under ₹65,000', slug: 'lenovo-ideapad-slim-5' },
      { name: 'ASUS Zenbook 14 OLED', priceTier: 'Mid-Tier', slug: 'asus-zenbook-14-oled' }
    ]
  },
  {
    id: 'architecture',
    name: 'Architecture, Civil & Spatial Design',
    shortName: 'Architecture BIM',
    badge: 'Revit & Rendering',
    badgeColor: 'bg-blue-50 text-blue-900 border-blue-200',
    degreeFocus: 'Building Information Modeling (BIM), photorealistic architectural rendering, parametric structural analysis, and GIS satellite mapping.',
    softwareStack: ['Autodesk Revit', 'Rhino 3D + Grasshopper', 'Lumion / Enscape', 'AutoCAD Architecture', 'SketchUp', 'V-Ray'],
    osRequirement: {
      status: 'Windows Required',
      explanation: 'Autodesk Revit is Windows-only. Lumion real-time raytracing requires high direct DirectX 12 hardware acceleration with dedicated high-wattage desktop/laptop GPUs.'
    },
    minimumSpec: {
      cpu: 'High single-core clock CPU (Intel i7 13th Gen / Ryzen 7)',
      ram: '16GB DDR5 (32GB strongly urged for BIM projects)',
      gpu: 'Dedicated NVIDIA RTX 3050 (6GB VRAM) or RTX 4050',
      storage: '1TB NVMe SSD (Architectural assets consume huge space)'
    },
    recommendedTarget: {
      cpu: 'Intel Core i7-13700H or AMD Ryzen 7 8845HS',
      ram: '32GB DDR5 dual-channel',
      gpu: 'NVIDIA RTX 4060 / 4070 (8GB VRAM minimum for Lumion)',
      battery: '100% sRGB / DCI-P3 calibrated color display (350+ nits)'
    },
    fatalTrap: {
      title: 'The "Color Inaccurate Budget Panel" Trap',
      description: 'Buying a laptop with a washed-out 45% NTSC screen. Architectural rendering materials look completely different when printed for jury reviews or projected on studio boards.'
    },
    certifiedModels: [
      { name: 'Acer Predator Helios Neo 16', priceTier: 'Mid-Range', slug: 'acer-predator-helios-neo-16' },
      { name: 'Lenovo Legion Slim 5', priceTier: 'Studio Choice', slug: 'lenovo-legion-slim-5' },
      { name: 'ASUS Vivobook Pro 15 OLED', priceTier: 'Display Champion', slug: 'asus-vivobook-pro-15' }
    ]
  },
  {
    id: 'data-science',
    name: 'Data Science, Statistics & Analytics',
    shortName: 'Data & ML',
    badge: 'Tensors & Datasets',
    badgeColor: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    degreeFocus: 'Tabular data analysis, pandas dataframe manipulation, statistical computing in R, and localized machine learning neural network development.',
    softwareStack: ['Jupyter Notebook', 'RStudio', 'Tableau Desktop', 'Power BI Desktop', 'PyTorch / TensorFlow', 'SQL Engines'],
    osRequirement: {
      status: 'Windows Recommended',
      explanation: 'Power BI Desktop requires native Windows. While macOS handles Python and R efficiently, business analytics coursework relying on Power BI necessitates a Windows environment.'
    },
    minimumSpec: {
      cpu: 'Intel Core i5 (12-core) or AMD Ryzen 5 (Zen 4)',
      ram: '16GB High-bandwidth RAM',
      gpu: 'Integrated GPU for tabular; NVIDIA RTX for local neural nets',
      storage: '512GB Fast PCIe 4.0 SSD'
    },
    recommendedTarget: {
      cpu: 'Intel Core Ultra 7 / AMD Ryzen 7 with dedicated NPU',
      ram: '32GB RAM (For loading multi-gigabyte datasets directly into memory)',
      gpu: 'NVIDIA RTX 4050/4060 with CUDA acceleration',
      battery: 'High endurance battery for library research'
    },
    fatalTrap: {
      title: 'The "Single-Channel Slow Memory" Trap',
      description: 'Laptops with a single 8GB memory stick have half the memory bandwidth of dual-channel setups, tripling data processing time when calculating aggregations in large Pandas tables.'
    },
    certifiedModels: [
      { name: 'HP Pavilion Plus 14 OLED', priceTier: 'Under ₹75,000', slug: 'hp-pavilion-plus-14' },
      { name: 'Lenovo ThinkBook 16 Gen 6', priceTier: 'Analytics Workhorse', slug: 'lenovo-thinkbook-16' },
      { name: 'ASUS TUF Gaming F15', priceTier: 'Budget CUDA', slug: 'asus-tuf-f15' }
    ]
  },
  {
    id: 'electronics',
    name: 'Electrical, Electronics & Robotics',
    shortName: 'EE & Embedded',
    badge: 'Circuits & Firmware',
    badgeColor: 'bg-teal-50 text-teal-900 border-teal-200',
    degreeFocus: 'Printed Circuit Board (PCB) routing, SPICE circuit simulation, FPGA logic synthesis, microcontroller flashing, and ROS robotics communication.',
    softwareStack: ['KiCad / Altium Designer', 'LTspice', 'MATLAB', 'Xilinx Vivado', 'Arduino IDE / PlatformIO', 'ROS / Gazebo'],
    osRequirement: {
      status: 'Windows Required',
      explanation: 'Altium Designer and Xilinx Vivado hardware programming suites are optimized for Windows x86. Physical USB COM port communication with microcontrollers can be erratic on emulated platforms.'
    },
    minimumSpec: {
      cpu: 'Intel Core i5 (12th Gen+) or AMD Ryzen 5',
      ram: '16GB RAM (Vivado synthesis requires high memory)',
      gpu: 'Integrated GPU acceptable; entry dGPU for 3D PCB rendering',
      storage: '512GB SSD + Multiple physical USB Type-A ports'
    },
    recommendedTarget: {
      cpu: 'Intel Core i7 / AMD Ryzen 7 with strong single-thread IPC',
      ram: '16GB or 32GB dual-channel',
      gpu: 'Dedicated NVIDIA RTX 2050 / 3050 (for Altium 3D clearance)',
      battery: 'Rugged chassis with full I/O (Ethernet, HDMI, 3x USB)'
    },
    fatalTrap: {
      title: 'The "No Physical USB-A Ports" Trap',
      description: 'Buying an ultra-minimal laptop with only USB-C ports. During lab practicals, connecting microcontrollers, logic analyzers, and oscilloscopes requires dangling adapters that frequently lose connection mid-flash.'
    },
    certifiedModels: [
      { name: 'Dell Inspiron 15 3520', priceTier: 'Budget Student', slug: 'dell-inspiron-15' },
      { name: 'Lenovo IdeaPad Gaming 3', priceTier: 'Robust I/O', slug: 'lenovo-ideapad-gaming-3' },
      { name: 'ASUS Vivobook 16X', priceTier: 'Engineering Value', slug: 'asus-vivobook-16x' }
    ]
  },
  {
    id: 'medicine-business',
    name: 'Commerce, Business, Law & Medicine',
    shortName: 'Business & Health',
    badge: 'Mobility & Battery',
    badgeColor: 'bg-stone-100 text-stone-900 border-stone-300',
    degreeFocus: 'Clinical case study research, 100+ page PDF medical textbook reading, complex Excel financial modeling, presentations, and all-day hospital/campus mobility.',
    softwareStack: ['Microsoft Excel (VBA/Macros)', 'SPSS Statistics', 'Notion / OneNote', 'Adobe Acrobat Pro', 'Zoom / Teams', 'Zotero'],
    osRequirement: {
      status: 'Platform Agnostic',
      explanation: 'Both macOS and Windows work brilliantly. Battery endurance (10+ hours), lightweight carry (under 1.4kg), and sharp anti-glare display are the highest priorities.'
    },
    minimumSpec: {
      cpu: 'Intel Core i5 / AMD Ryzen 5 / Apple M1/M2',
      ram: '8GB minimum; 16GB strongly advised for multi-tab longevity',
      gpu: 'Integrated graphics (No discrete GPU needed)',
      storage: '512GB Fast SSD'
    },
    recommendedTarget: {
      cpu: 'Apple Silicon M2 / Intel Core Ultra 5 / AMD Ryzen 7',
      ram: '16GB Unified or LPDDR5',
      gpu: 'Efficient integrated engine',
      battery: '12+ hours real battery life + under 1.3kg chassis weight'
    },
    fatalTrap: {
      title: 'The "Heavy 2.4kg Gaming Laptop" Trap',
      description: 'Buying a heavy gaming laptop with a massive 300W charging brick. Carrying 3.5kg total weight across campus and hospital rotations every day causes physical fatigue and neck strain.'
    },
    certifiedModels: [
      { name: 'Apple MacBook Air 13-inch (M2)', priceTier: 'The Gold Standard', slug: 'apple-macbook-air-m2' },
      { name: 'Lenovo Yoga Slim 6 OLED', priceTier: 'Premium Ultrabook', slug: 'lenovo-yoga-slim-6' },
      { name: 'HP Pavilion 14 Lightweight', priceTier: 'Under ₹55,000', slug: 'hp-pavilion-14' }
    ]
  }
];

export function AcademicSyllabusExplorer() {
  const [activeBranchId, setActiveBranchId] = useState<string>('mechanical');

  const branch = BRANCHES.find((b) => b.id === activeBranchId) || BRANCHES[0];

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden">
      
      {/* Explorer Header */}
      <div className="p-6 sm:p-8 bg-stone-50/80 border-b border-stone-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100/70 border border-amber-300 text-amber-950 text-xs font-bold mb-2">
              <GraduationCap className="w-3.5 h-3.5 text-amber-700" />
              <span>Academic Hardware Standards Directory (2026 Term)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
              Hardware Requirements by University Degree
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
              Select your academic discipline to view the verified hardware floor, critical software requirements, and common purchasing traps.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/methodology"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-stone-950 bg-white px-3.5 py-2 rounded-xl border border-stone-200 shadow-2xs hover:shadow-xs transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Testing Methodology</span>
            </Link>
          </div>
        </div>

        {/* Branch Selection Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-6 scrollbar-none">
          {BRANCHES.map((item) => {
            const isSelected = item.id === activeBranchId;
            return (
              <button
                key={item.id}
                onClick={() => setActiveBranchId(item.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-stone-900 text-white shadow-md shadow-stone-900/10'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Explorer Content Body */}
      <div className="p-6 sm:p-8 space-y-8">
        
        {/* Branch Overview Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-stone-950">{branch.name}</h3>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${branch.badgeColor}`}>
                {branch.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-600 max-w-2xl leading-relaxed">
              {branch.degreeFocus}
            </p>
          </div>

          {/* OS Warning Box */}
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 max-w-sm shrink-0">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-900 mb-1">
              <span className={`w-2 h-2 rounded-full ${branch.osRequirement.status === 'Windows Required' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              <span>OS Guidance: {branch.osRequirement.status}</span>
            </div>
            <p className="text-[11px] text-stone-600 leading-snug">
              {branch.osRequirement.explanation}
            </p>
          </div>
        </div>

        {/* Tested Software Toolchain Chips */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-2 font-mono">
            Verified Syllabus Software Packages
          </span>
          <div className="flex flex-wrap gap-2">
            {branch.softwareStack.map((soft, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-100 text-stone-800 text-xs font-semibold border border-stone-200/80"
              >
                <Terminal className="w-3 h-3 text-stone-500" />
                <span>{soft}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Spec Matrix: Minimum Floor vs Recommended 4-Year Target */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Minimum Floor */}
          <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-stone-600" />
                <span>Academic Minimum Floor</span>
              </span>
              <span className="text-[10px] font-bold text-stone-600 bg-white px-2 py-0.5 rounded border border-stone-200">
                Passing Grade
              </span>
            </div>
            <p className="text-xs text-stone-500 leading-snug">
              The bare minimum hardware to pass course labs without catastrophic failures:
            </p>

            <ul className="space-y-2 text-xs text-stone-800 pt-1">
              <li className="flex items-start gap-2">
                <Cpu className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span><strong>CPU:</strong> {branch.minimumSpec.cpu}</span>
              </li>
              <li className="flex items-start gap-2">
                <Layers className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span><strong>RAM:</strong> {branch.minimumSpec.ram}</span>
              </li>
              <li className="flex items-start gap-2">
                <Laptop className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span><strong>GPU:</strong> {branch.minimumSpec.gpu}</span>
              </li>
              <li className="flex items-start gap-2">
                <HardDrive className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                <span><strong>Storage:</strong> {branch.minimumSpec.storage}</span>
              </li>
            </ul>
          </div>

          {/* Recommended 4-Year Target */}
          <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Recommended 4-Year Target</span>
              </span>
              <span className="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300">
                Degree Longevity
              </span>
            </div>
            <p className="text-xs text-amber-900/80 leading-snug">
              Engineered to comfortably handle senior-year thesis simulations and multi-tasking:
            </p>

            <ul className="space-y-2 text-xs text-stone-900 pt-1">
              <li className="flex items-start gap-2">
                <Cpu className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span><strong>CPU:</strong> {branch.recommendedTarget.cpu}</span>
              </li>
              <li className="flex items-start gap-2">
                <Layers className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span><strong>RAM:</strong> {branch.recommendedTarget.ram}</span>
              </li>
              <li className="flex items-start gap-2">
                <Laptop className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span><strong>GPU:</strong> {branch.recommendedTarget.gpu}</span>
              </li>
              <li className="flex items-start gap-2">
                <HardDrive className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span><strong>Thermal/Power:</strong> {branch.recommendedTarget.battery}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Fatal Trap Alert Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/60 border border-rose-200 text-xs sm:text-sm text-rose-950 flex items-start gap-3.5">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-rose-900 block text-xs uppercase tracking-wide">
              The #1 Costly Trap: {branch.fatalTrap.title}
            </span>
            <p className="text-xs text-rose-900/85 leading-relaxed">
              {branch.fatalTrap.description}
            </p>
          </div>
        </div>

        {/* Certified Reference Models & Action Buttons */}
        <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-stone-500">
            <span>Official Syllabus Reference Catalog · 2026 Term</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              href="/will-it-run"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-xs font-bold text-stone-800 hover:bg-stone-50 transition-colors"
            >
              <span>Test Specific Software</span>
            </Link>

            <Link
              href="/quiz"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-xs font-bold text-white transition-all shadow-sm active:scale-98"
            >
              <span>Match Laptops for This Degree</span>
              <ArrowRight className="w-3.5 h-3.5 text-stone-300" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

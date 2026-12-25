import React, { useState, useEffect } from 'react';
import { useRouter, Link } from '../router.tsx';
import { Laptop } from '../types.ts';
import { db } from '../db/store.ts';
import { usePageMetadata } from '../utils/seo.ts';
import {
  Scale,
  Plus,
  X,
  Check,
  AlertCircle,
  Cpu,
  Layers,
  HardDrive,
  Monitor,
  Battery,
  Weight,
  ExternalLink,
  ArrowRight
} from 'lucide-react';

export function CompareView() {
  const { searchParams, navigate } = useRouter();
  const [selectedLaptops, setSelectedLaptops] = useState<Laptop[]>([]);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const allCatalog = db.getAllLaptops();

  const comparisonTitle = selectedLaptops.length > 1
    ? `Compare ${selectedLaptops.map(l => `${l.brand} ${l.model}`).join(' vs ')} | LaptopMatch`
    : 'Compare College Laptops Side-by-Side | LaptopMatch';

  const comparisonDesc = selectedLaptops.length > 1
    ? `Side-by-side comparison of ${selectedLaptops.map(l => l.model).join(', ')}: CPU power, RAM expansion, thermal cooling, battery benchmarks, and degree suitability.`
    : 'Compare up to 3 student laptops side-by-side with genuine benchmarks, real weight, battery runtime, and academic trade-offs.';

  usePageMetadata({
    title: comparisonTitle,
    description: comparisonDesc,
    canonicalPath: '/compare',
    ogType: 'website',
    keywords: [
      'compare laptops for college',
      'laptop comparison tool india',
      'student laptop spec comparison'
    ]
  });

  useEffect(() => {
    if (searchParams.has('slugs')) {
      const slugQuery = searchParams.get('slugs') || '';
      const slugs: string[] = Array.from(
        new Set(slugQuery.split(',').map(s => s.trim().toLowerCase()).filter(Boolean))
      );
      const loaded = slugs
        .map((s: string) => db.getLaptopBySlug(s))
        .filter((l): l is Laptop => !!l)
        .slice(0, 3);
      setSelectedLaptops(loaded);
    } else {
      // Default to first 2 laptops when user opens /compare directly
      setSelectedLaptops(allCatalog.slice(0, 2));
    }
  }, [searchParams]);

  useEffect(() => {
    if (!addModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAddModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [addModalOpen]);

  const showNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 3500);
  };

  const updateUrl = (laptops: Laptop[]) => {
    const slugs = laptops.map(l => l.slug).join(',');
    navigate(`/compare?slugs=${encodeURIComponent(slugs)}`);
  };

  const removeLaptop = (id: string) => {
    const updated = selectedLaptops.filter(l => l.id !== id);
    setSelectedLaptops(updated);
    updateUrl(updated);
  };

  const addLaptop = (laptop: Laptop) => {
    if (selectedLaptops.length >= 3) {
      showNotice('You can compare a maximum of 3 laptops at a time.');
      return;
    }
    if (selectedLaptops.some(l => l.id === laptop.id)) {
      showNotice('This laptop is already added to comparison.');
      return;
    }
    const updated = [...selectedLaptops, laptop];
    setSelectedLaptops(updated);
    setAddModalOpen(false);
    updateUrl(updated);
  };

  // Helper to highlight differences
  const isDifferent = (getter: (l: Laptop) => string | number | boolean) => {
    if (selectedLaptops.length < 2) return false;
    const firstVal = getter(selectedLaptops[0]);
    return selectedLaptops.some(l => getter(l) !== firstVal);
  };

  return (
    <div className="py-10 sm:py-16 bg-stone-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-200 text-stone-700 mb-2">
              <Scale className="w-3.5 h-3.5" />
              <span>Side-by-Side Matrix</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Compare Student Laptops
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              Evaluating hardware trade-offs across {selectedLaptops.length} models. Distinct differences are highlighted.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {selectedLaptops.length < 3 && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 text-xs font-semibold rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Laptop ({selectedLaptops.length}/3)</span>
              </button>
            )}
            <Link
              href="/quiz"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold rounded-xl border border-stone-200 transition-all"
            >
              <span>Retake Quiz</span>
            </Link>
          </div>
        </div>

        {notice && (
          <div role="status" className="mb-4 px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {selectedLaptops.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
            <Scale className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-stone-900">No laptops currently selected</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-6">
              Pick up to three laptops from our verified catalog to compare their weight, battery, CPU, and software scores.
            </p>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="px-5 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Select from catalog
            </button>
          </div>
        ) : (
          /* Responsive Comparison Matrix (Horizontal scroll with sticky headers) */
          <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                
                {/* Laptops Header Row */}
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-100/75">
                    <th className="sticky left-0 z-20 bg-stone-100 p-4 sm:p-5 w-44 sm:w-48 text-xs font-bold uppercase tracking-wider text-stone-500 border-r border-stone-200/70">
                      Specification
                    </th>
                    {selectedLaptops.map(lap => (
                      <th key={lap.id} className="p-4 sm:p-5 align-top min-w-[220px]">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-stone-500 tracking-wider">
                              {lap.brand}
                            </span>
                            <h3 className="text-base font-bold text-stone-900 leading-snug mt-0.5">
                              {lap.model}
                            </h3>
                            <div className="mt-2 text-xs font-semibold text-stone-700 bg-white px-2 py-1 rounded border border-stone-200 inline-block">
                              {lap.display_price_text || 'Price unavailable'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLaptop(lap.id)}
                            className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                            title="Remove from comparison"
                            aria-label={`Remove ${lap.brand} ${lap.model} from comparison`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </th>
                    ))}
                    {selectedLaptops.length < 3 && (
                      <th className="p-5 align-middle text-center bg-stone-50/50 border-l border-stone-100">
                        <button
                          type="button"
                          onClick={() => setAddModalOpen(true)}
                          className="flex flex-col items-center justify-center gap-1.5 text-stone-400 hover:text-stone-700 transition-colors mx-auto cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-full border border-dashed border-stone-300 flex items-center justify-center">
                            <Plus className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-semibold">Add 3rd Laptop</span>
                        </button>
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100 text-xs">
                  
                  {/* Price Row */}
                  <tr className={isDifferent(l => l.reference_price_inr ?? 'unavailable') ? 'bg-amber-50/20' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Price (Verified Status)</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-semibold">{lap.display_price_text || 'Price unavailable'}</div>
                        <div className="text-[10px] text-stone-400">Development data label</div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* CPU */}
                  <tr className={isDifferent(l => l.cpu) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Processor (CPU)</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-bold">{lap.cpu}</div>
                        <div className="text-[10px] text-stone-500 mt-0.5">{lap.cpu_generation}</div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* GPU */}
                  <tr className={isDifferent(l => l.gpu) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Graphics (GPU)</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-semibold">{lap.gpu}</div>
                        <div className="text-[10px] text-stone-500">VRAM: {lap.gpu_vram}</div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* RAM */}
                  <tr className={isDifferent(l => l.ram) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Memory (RAM)</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-bold">{lap.ram}GB {lap.ram_type}</div>
                        <div className={`text-[10px] ${lap.ram_upgradeable ? 'text-emerald-700 font-semibold' : 'text-stone-400'}`}>
                          {lap.ram_upgradeable ? 'Upgradeable SO-DIMM' : 'Soldered (No upgrade)'}
                        </div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Storage */}
                  <tr className={isDifferent(l => l.storage) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Storage</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800 font-semibold">
                        {lap.storage}GB {lap.storage_type}
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Display */}
                  <tr className={isDifferent(l => l.panel_type) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Display</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-semibold">{lap.display_size}" {lap.resolution}</div>
                        <div className="text-[10px] text-stone-500">{lap.refresh_rate}Hz · {lap.panel_type} ({lap.color_gamut})</div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Battery */}
                  <tr className={isDifferent(l => l.battery_score) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Battery Runtime</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-semibold">{lap.battery}</div>
                        <div className="text-[10px] text-stone-500 mt-0.5">Rating: {lap.battery_score}/100</div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Weight */}
                  <tr className={isDifferent(l => l.weight) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Weight</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-bold">{lap.weight} kg</div>
                        <div className="text-[10px] text-stone-500">
                          {lap.weight <= 1.35 ? 'Featherweight' : lap.weight <= 1.8 ? 'Normal Commute' : 'Desk Heavy'}
                        </div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Operating System */}
                  <tr className={isDifferent(l => l.operating_system) ? 'bg-stone-50/60' : ''}>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Operating System</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 font-bold text-stone-900">
                        {lap.operating_system}
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Student Suitability Score */}
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Student Suitability</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-extrabold text-sm">{Math.round((lap.portability_score + lap.battery_score) / 2)}/100</div>
                        <p className="text-[10px] text-stone-500 line-clamp-2 mt-0.5">{lap.student_suitability}</p>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Coding Suitability */}
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Coding Suitability</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-extrabold text-sm">{lap.coding_score}/100</div>
                        <p className="text-[10px] text-stone-500 line-clamp-2 mt-0.5">{lap.coding_suitability}</p>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Gaming Suitability */}
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Gaming Suitability</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-extrabold text-sm">{lap.gaming_score}/100</div>
                        <p className="text-[10px] text-stone-500 line-clamp-2 mt-0.5">{lap.gaming_suitability}</p>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* Value Score */}
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Hardware Value Score</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4 text-stone-800">
                        <div className="font-extrabold text-sm text-emerald-800">{lap.value_score}/100</div>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                  {/* View Details Link */}
                  <tr>
                    <td className="sticky left-0 z-10 bg-white border-r border-stone-100 p-4 font-semibold text-stone-500">Action</td>
                    {selectedLaptops.map(lap => (
                      <td key={lap.id} className="p-4">
                        <Link
                          href={`/laptops/${lap.slug}`}
                          className="inline-flex items-center gap-1 font-semibold text-stone-900 hover:text-stone-600"
                        >
                          <span>Full review</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    ))}
                    {selectedLaptops.length < 3 && <td className="p-4 bg-stone-50/20"></td>}
                  </tr>

                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal for adding laptops */}
        {addModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="compare-add-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAddModalOpen(false);
            }}
          >
            <div className="bg-white rounded-2xl border border-stone-200 p-6 max-w-lg w-full shadow-2xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <h3 id="compare-add-modal-title" className="font-bold text-stone-900 text-base">Select a laptop to compare</h3>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  aria-label="Close add laptop modal"
                  className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto py-3 space-y-2 flex-1">
                {allCatalog.map(lap => {
                  const alreadyAdded = selectedLaptops.some(l => l.id === lap.id);
                  return (
                    <button
                      key={lap.id}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => addLaptop(lap)}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                        alreadyAdded
                          ? 'opacity-40 bg-stone-100 border-stone-200 cursor-not-allowed'
                          : 'bg-stone-50 hover:bg-stone-100 border-stone-200 cursor-pointer'
                      }`}
                    >
                      <div>
                        <div className="text-[10px] font-semibold text-stone-400 uppercase">{lap.brand}</div>
                        <div className="font-bold text-xs text-stone-900">{lap.model}</div>
                        <div className="text-[11px] text-stone-500">{lap.cpu.split('(')[0]} · {lap.ram}GB RAM · {lap.weight}kg</div>
                      </div>
                      <div className="text-xs font-semibold text-stone-700">
                        {alreadyAdded ? 'Added' : '+ Add'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-stone-100 text-right">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

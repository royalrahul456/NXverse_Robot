import React, { useState, useEffect, useRef } from 'react';
import {
  TelegramUser,
  CollageConfig,
  CollageGrid,
  CollageExportFormat,
  Collage20Config,
  Collage20Mode,
  ImageFitMode,
  ResolutionPreset,
} from '../types';
import { SAMPLE_SCREENSHOTS, get20SampleScreenshots } from '../data/sampleScreenshots';
import {
  generateCollagePages,
  RenderedCollagePage,
  convertDataUrlFormat,
  render20PhotoCollage,
  Rendered20CollageResult,
  getResolutionDimensions,
  calculate20PhotoGridTiles,
} from '../services/collageEngine';
import {
  Layers,
  Upload,
  Download,
  Copy,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Check,
  FileImage,
  Maximize2,
  RefreshCw,
  ShoppingBag,
  MessageSquare,
  Zap,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  MoveLeft,
  MoveRight,
  Eye,
  Info,
} from 'lucide-react';

interface CollageLabProps {
  currentUser: TelegramUser;
}

export const CollageLab: React.FC<CollageLabProps> = ({ currentUser }) => {
  // Tab selector: '20_PHOTO' (Active standard) vs 'STANDARD_AUTO'
  const [activeTab, setActiveTab] = useState<'20_PHOTO' | 'STANDARD_AUTO'>('20_PHOTO');

  // ---------------------------------------------------------------------------
  // ADVANCED 20-PHOTO COLLAGE ENGINE STATE
  // ---------------------------------------------------------------------------
  const [photos20, setPhotos20] = useState<string[]>(() => get20SampleScreenshots());
  const [collage20Config, setCollage20Config] = useState<Collage20Config>({
    mode: 'EVEN', // EVEN: 4x5, ODD: 5x4
    fitMode: 'FIT', // FIT (Default, 100% visible) | COVER (edge-to-edge)
    resolutionPreset: 'SQUARE', // 2048x2048 default
    customWidth: 2048,
    customHeight: 2048,
    backgroundColor: '#090d16',
    tileGutter: 0, // 0px default full canvas coverage
    outerPadding: 0, // 0px default
    borderWidth: 0, // 0px default
    borderColor: '#38bdf8',
    showNumbers: true, // Badges 01-20
    watermarkText: currentUser.savedWatermark || 'Verified Trainer',
    exportFormat: 'png', // Default lossless HD
    exportQuality: 0.95,
  });

  const [rendered20Result, setRendered20Result] = useState<Rendered20CollageResult | null>(null);
  const [isRendering20, setIsRendering20] = useState(false);
  const [error20, setError20] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const singleSlotInputRef = useRef<HTMLInputElement>(null);
  const [replacingSlotIndex, setReplacingSlotIndex] = useState<number | null>(null);
  const batchFileInputRef = useRef<HTMLInputElement>(null);

  // ---------------------------------------------------------------------------
  // STANDARD AUTO GRID COLLAGE STATE (Preserved)
  // ---------------------------------------------------------------------------
  const [images, setImages] = useState<string[]>(
    SAMPLE_SCREENSHOTS.slice(0, 6).map((s) => s.dataUrl)
  );
  const [config, setConfig] = useState<CollageConfig>({
    layout: 'AUTO',
    borderPx: 2,
    borderColor: '#38bdf8',
    cornerRadius: 12,
    cropPhoneUI: true,
    smartAIOrdering: true,
    watermarkType: 'BOT',
    customWatermarkText: currentUser.savedWatermark || 'Verified Seller',
    gap: 12,
    backgroundColor: '#090d16',
    exportFormat: 'jpeg',
    exportQuality: 0.95,
  });
  const [pages, setPages] = useState<RenderedCollagePage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [isRendering, setIsRendering] = useState(false);
  const [limitError, setLimitError] = useState<string | null>(null);

  // Shared Notifications
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [downloadSuccessToast, setDownloadSuccessToast] = useState<string | null>(null);
  const [isFullscreenModalOpen, setIsFullscreenModalOpen] = useState(false);
  const legacyFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setDownloadSuccessToast(msg);
    setTimeout(() => setDownloadSuccessToast(null), 3000);
  };

  // ---------------------------------------------------------------------------
  // 20-PHOTO ENGINE RENDER EFFECT
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let isCancelled = false;

    const render20 = async () => {
      if (photos20.length !== 20) {
        setRendered20Result(null);
        if (photos20.length < 20) {
          setError20(`Missing ${20 - photos20.length} photo(s). Exactly 20 photos required for the mathematical grid.`);
        } else {
          setError20(`You have ${photos20.length} photos selected. Please select exactly 20 photos.`);
        }
        return;
      }

      setError20(null);
      setIsRendering20(true);
      try {
        const result = await render20PhotoCollage(photos20, collage20Config);
        if (!isCancelled) {
          setRendered20Result(result);
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.error('20-Photo collage error:', err);
          setError20(err.message || 'Failed to render 20-photo collage');
        }
      } finally {
        if (!isCancelled) {
          setIsRendering20(false);
        }
      }
    };

    render20();

    return () => {
      isCancelled = true;
    };
  }, [photos20, collage20Config]);

  // ---------------------------------------------------------------------------
  // STANDARD AUTO GRID RENDER EFFECT (Preserved)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (activeTab !== 'STANDARD_AUTO') return;

    let isCancelled = false;
    const renderStandard = async () => {
      if (images.length === 0) {
        setPages([]);
        setLimitError(null);
        return;
      }
      if (images.length > 20) {
        setPages([]);
        setLimitError(
          `The collage limit is 20 images. Collages can only be generated when you provide 20 or fewer images (you currently have ${images.length} images selected).`
        );
        return;
      }
      setLimitError(null);
      setIsRendering(true);
      try {
        const rendered = await generateCollagePages(images, config);
        if (!isCancelled) {
          setPages(rendered);
          if (activePageIndex >= rendered.length) {
            setActivePageIndex(0);
          }
        }
      } catch (err: any) {
        if (!isCancelled) {
          setLimitError(err.message || 'Failed to generate collage');
        }
      } finally {
        if (!isCancelled) {
          setIsRendering(false);
        }
      }
    };

    renderStandard();
    return () => {
      isCancelled = true;
    };
  }, [images, config, activeTab]);

  // ---------------------------------------------------------------------------
  // 20-PHOTO ENGINE OPERATIONS (Move, Replace, Delete, Samples)
  // ---------------------------------------------------------------------------
  const handleMovePhoto = (fromIndex: number, direction: 'left' | 'right') => {
    const toIndex = direction === 'left' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= photos20.length) return;
    const updated = [...photos20];
    const temp = updated[fromIndex];
    updated[fromIndex] = updated[toIndex];
    updated[toIndex] = temp;
    setPhotos20(updated);
    showToast(`Moved photo #${fromIndex + 1} to position #${toIndex + 1}`);
  };

  const handleRemovePhoto20 = (indexToRemove: number) => {
    setPhotos20((prev) => prev.filter((_, i) => i !== indexToRemove));
    showToast(`Removed photo #${indexToRemove + 1}. Send or add another photo to reach 20.`);
  };

  const handleStartReplaceSlot = (index: number) => {
    setReplacingSlotIndex(index);
    if (singleSlotInputRef.current) {
      singleSlotInputRef.current.value = '';
      singleSlotInputRef.current.click();
    }
  };

  const handleSingleSlotSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || replacingSlotIndex === null) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const newUrl = event.target.result as string;
        setPhotos20((prev) => {
          const next = [...prev];
          next[replacingSlotIndex] = newUrl;
          return next;
        });
        showToast(`Replaced photo #${replacingSlotIndex + 1} successfully.`);
      }
      setReplacingSlotIndex(null);
    };
    reader.readAsDataURL(file);
  };

  const handleBatchUpload20 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const filesArray: File[] = Array.from(files);
    let loaded = 0;
    const newItems: string[] = [];

    filesArray.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          newItems.push(event.target.result as string);
        }
        loaded++;
        if (loaded === filesArray.length) {
          setPhotos20((prev) => {
            const combined = [...prev, ...newItems];
            if (combined.length > 20) {
              showToast(`Uploaded ${newItems.length} photos. Kept exactly 20 photos for the grid.`);
              return combined.slice(0, 20);
            }
            showToast(`Added ${newItems.length} photos. Total: ${combined.length}/20.`);
            return combined;
          });
        }
      };
      reader.readAsDataURL(file);
    });

    if (batchFileInputRef.current) {
      batchFileInputRef.current.value = '';
    }
  };

  const handleFillWithSamples = () => {
    const samples = get20SampleScreenshots();
    if (photos20.length >= 20) {
      setPhotos20(samples);
      showToast('Loaded 20 diverse Pokémon GO screenshots!');
      return;
    }
    const needed = 20 - photos20.length;
    const toAdd = samples.slice(0, needed);
    setPhotos20((prev) => [...prev, ...toAdd]);
    showToast(`Filled remaining ${needed} slots with Pokémon GO samples! Total: 20/20.`);
  };

  // Drag and drop reordering
  const handleDragStart = (idx: number) => {
    setDraggedIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnIndex = (dropIndex: number) => {
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }
    const next = [...photos20];
    const [moved] = next.splice(draggedIndex, 1);
    next.splice(dropIndex, 0, moved);
    setPhotos20(next);
    showToast(`Reordered photo #${draggedIndex + 1} to position #${dropIndex + 1}`);
    setDraggedIndex(null);
  };

  // ---------------------------------------------------------------------------
  // EXPORT / DOWNLOAD HANDLERS
  // ---------------------------------------------------------------------------
  const handleDownload20 = (formatOverride?: CollageExportFormat) => {
    if (!rendered20Result) return;
    const fmt = formatOverride || collage20Config.exportFormat;
    const a = document.createElement('a');
    a.href = rendered20Result.dataUrl;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    a.download = `NX_VERSE_NITRO_20_${collage20Config.mode}_${collage20Config.fitMode}_${timestamp}.${fmt === 'jpeg' ? 'jpg' : fmt}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Downloaded 20-Photo ${collage20Config.mode} Collage (${fmt.toUpperCase()})`);
  };

  const handleCopy20ToClipboard = async () => {
    if (!rendered20Result) return;
    try {
      let pngUrl = rendered20Result.dataUrl;
      if (rendered20Result.format !== 'png') {
        const converted = await convertDataUrlFormat(rendered20Result.dataUrl, 'png');
        pngUrl = converted.dataUrl;
      }
      const res = await fetch(pngUrl);
      const blob = await res.blob();
      if (navigator.clipboard && typeof (window as any).ClipboardItem !== 'undefined') {
        const item = new (window as any).ClipboardItem({ 'image/png': blob });
        await navigator.clipboard.write([item]);
        setCopiedNotification(true);
        setTimeout(() => setCopiedNotification(false), 2500);
        showToast('Copied HD 20-photo collage to clipboard! Ready to paste into Telegram or Discord.');
      } else {
        await navigator.clipboard.writeText(pngUrl);
        setCopiedNotification(true);
        setTimeout(() => setCopiedNotification(false), 2500);
        showToast('Copied collage data URL to clipboard.');
      }
    } catch (err) {
      console.warn('Clipboard write failed:', err);
      showToast('Clipboard access unavailable. Please use the Download button.');
    }
  };

  // Standard Auto Grid Single Download (Preserved)
  const handleDownloadSingleStandard = (formatOverride?: CollageExportFormat) => {
    const page = pages[activePageIndex];
    if (!page) return;
    const fmt = formatOverride || config.exportFormat || 'jpeg';
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `NX_VERSE_Collage_P${activePageIndex + 1}.${fmt === 'jpeg' ? 'jpg' : fmt}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Downloaded page ${activePageIndex + 1} (${fmt.toUpperCase()})`);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '—';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Dimensions summary
  const currentDimensions = getResolutionDimensions(
    collage20Config.resolutionPreset,
    collage20Config.customWidth,
    collage20Config.customHeight
  );

  const previewTiles = calculate20PhotoGridTiles(
    collage20Config.mode,
    currentDimensions.width,
    currentDimensions.height,
    collage20Config.outerPadding,
    collage20Config.tileGutter
  );

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Toast Notification */}
      {downloadSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-cyan-500/50 text-slate-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-semibold text-cyan-200">{downloadSuccessToast}</span>
        </div>
      )}

      {/* Hidden inputs for slot replacement and batch uploads */}
      <input
        ref={singleSlotInputRef}
        type="file"
        accept="image/*"
        onChange={handleSingleSlotSelected}
        className="hidden"
      />
      <input
        ref={batchFileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleBatchUpload20}
        className="hidden"
      />

      {/* Header Banner */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              ⚡ Production Engine v.04
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-400 bg-slate-800 border border-slate-700">
              Strict Equal Size Guaranteed
            </span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Layers className="w-6 h-6 text-cyan-400" />
            <span>NX VERSE NITRO — Advanced 20-Photo Collage Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Mathematical 20-photo grid layouts: <strong>EVEN Mode (4×5)</strong> and <strong>ODD Mode (5×4)</strong>. All 20 photos occupy strictly identical calculated tiles with 100% canvas coverage and zero crop loss.
          </p>
        </div>

        {/* Engine Mode Tabs */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-stretch md:self-auto">
          <button
            onClick={() => setActiveTab('20_PHOTO')}
            className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-all ${
              activeTab === '20_PHOTO'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>⚡ 20-Photo Engine (EVEN / ODD)</span>
          </button>
          <button
            onClick={() => setActiveTab('STANDARD_AUTO')}
            className={`px-3 py-2 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-all ${
              activeTab === 'STANDARD_AUTO'
                ? 'bg-slate-800 text-white border border-slate-700'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Standard Auto Grid</span>
          </button>
        </div>
      </div>

      {/* =======================================================================
          TAB 1: ADVANCED 20-PHOTO COLLAGE ENGINE
      ======================================================================= */}
      {activeTab === '20_PHOTO' && (
        <div className="space-y-6">
          {/* Top Quick Actions & Presets Bar */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Photo Count Status Pill */}
              <div
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-2 border ${
                  photos20.length === 20
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}
              >
                {photos20.length === 20 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                )}
                <span>
                  {photos20.length}/20 Photos {photos20.length === 20 ? '• Grid Complete' : `(${20 - photos20.length} Missing)`}
                </span>
              </div>

              {/* Load 20 Samples Button */}
              <button
                onClick={handleFillWithSamples}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Load 20 diverse Pokémon GO screenshots"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>{photos20.length < 20 ? '⚡ Fill Remaining with Samples' : '⚡ Reload 20 Samples'}</span>
              </button>

              {/* Batch Upload Button */}
              <button
                onClick={() => batchFileInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Upload Batch Photos</span>
              </button>
            </div>

            {/* Export & Copy Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy20ToClipboard}
                disabled={!rendered20Result || isRendering20}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                {copiedNotification ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedNotification ? 'Copied!' : 'Copy'}</span>
              </button>

              <button
                onClick={() => handleDownload20('png')}
                disabled={!rendered20Result || isRendering20}
                className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 shadow-md shadow-cyan-500/20"
              >
                <Download className="w-4 h-4" />
                <span>Export Lossless PNG ({currentDimensions.width}×{currentDimensions.height})</span>
              </button>
            </div>
          </div>

          {/* Missing Photos Warning Banner */}
          {photos20.length !== 20 && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <div>
                  <span className="font-bold text-amber-300">
                    {photos20.length < 20
                      ? `Grid Incomplete: ${20 - photos20.length} photo(s) missing.`
                      : `Too many photos: ${photos20.length} photos selected.`}
                  </span>{' '}
                  The 20-Photo Engine requires exactly 20 photos so all tiles have strictly equal dimensions without blank cells.
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {photos20.length < 20 ? (
                  <button
                    onClick={handleFillWithSamples}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs transition-colors hover:bg-amber-400"
                  >
                    Auto-Fill to 20 Photos
                  </button>
                ) : (
                  <button
                    onClick={() => setPhotos20((prev) => prev.slice(0, 20))}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs transition-colors hover:bg-amber-400"
                  >
                    Trim to 20 Photos
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Main 2-Column Studio Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls Column (5 cols) */}
            <div className="lg:col-span-5 space-y-5">
              {/* Section 1: MODE SELECTOR (EVEN vs ODD) */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>1. Collage Mode (20 Photos)</span>
                  </h3>
                  <span className="text-[11px] text-cyan-400 font-bold">
                    {collage20Config.mode === 'EVEN' ? '4 Cols × 5 Rows' : '5 Cols × 4 Rows'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* EVEN MODE CARD */}
                  <div
                    onClick={() => setCollage20Config((prev) => ({ ...prev, mode: 'EVEN' }))}
                    className={`cursor-pointer p-4 rounded-xl border transition-all text-left flex flex-col justify-between ${
                      collage20Config.mode === 'EVEN'
                        ? 'bg-cyan-500/10 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-black text-white">EVEN MODE</span>
                        {collage20Config.mode === 'EVEN' && (
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        )}
                      </div>
                      <div className="text-[11px] text-cyan-300 font-mono font-semibold">4 cols × 5 rows</div>
                      <div className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                        Photos 01–20 arranged left-to-right, top-to-bottom. Equal tile width &amp; height.
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-800/80 font-mono text-[9px] text-slate-400 grid grid-cols-4 gap-0.5 text-center">
                      <div className="bg-slate-800 py-0.5 rounded">01</div>
                      <div className="bg-slate-800 py-0.5 rounded">02</div>
                      <div className="bg-slate-800 py-0.5 rounded">03</div>
                      <div className="bg-slate-800 py-0.5 rounded">04</div>
                    </div>
                  </div>

                  {/* ODD MODE CARD */}
                  <div
                    onClick={() => setCollage20Config((prev) => ({ ...prev, mode: 'ODD' }))}
                    className={`cursor-pointer p-4 rounded-xl border transition-all text-left flex flex-col justify-between ${
                      collage20Config.mode === 'ODD'
                        ? 'bg-cyan-500/10 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-black text-white">ODD MODE</span>
                        {collage20Config.mode === 'ODD' && (
                          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        )}
                      </div>
                      <div className="text-[11px] text-cyan-300 font-mono font-semibold">5 cols × 4 rows</div>
                      <div className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                        Photos 01–20 arranged left-to-right, top-to-bottom. Equal tile width &amp; height.
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-800/80 font-mono text-[9px] text-slate-400 grid grid-cols-5 gap-0.5 text-center">
                      <div className="bg-slate-800 py-0.5 rounded">01</div>
                      <div className="bg-slate-800 py-0.5 rounded">02</div>
                      <div className="bg-slate-800 py-0.5 rounded">03</div>
                      <div className="bg-slate-800 py-0.5 rounded">04</div>
                      <div className="bg-slate-800 py-0.5 rounded">05</div>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>
                    <strong>Rule:</strong> Both EVEN and ODD modes contain exactly 20 photos. Zero irregular blocks, zero merged cells.
                  </span>
                </div>
              </div>

              {/* Section 2: IMAGE-FITTING OPTIONS (FIT vs COVER) */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Eye className="w-4 h-4 text-cyan-400" />
                    <span>2. Image Fitting &amp; Preservation</span>
                  </h3>
                  <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {collage20Config.fitMode === 'FIT' ? '100% Detail Safe' : 'Edge-To-Edge'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* FIT / CONTAIN (DEFAULT) */}
                  <div
                    onClick={() => setCollage20Config((prev) => ({ ...prev, fitMode: 'FIT' }))}
                    className={`cursor-pointer p-3.5 rounded-xl border transition-all text-left ${
                      collage20Config.fitMode === 'FIT'
                        ? 'bg-cyan-500/10 border-cyan-500/60 shadow-md shadow-cyan-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">FIT / CONTAIN</span>
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded">
                        Default
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Shows the <strong>entire original photo</strong> within its tile. 100% preserves CP, IV, stats, usernames, and Pokémon. Zero distortion or cropping.
                    </p>
                  </div>

                  {/* COVER */}
                  <div
                    onClick={() => setCollage20Config((prev) => ({ ...prev, fitMode: 'COVER' }))}
                    className={`cursor-pointer p-3.5 rounded-xl border transition-all text-left ${
                      collage20Config.fitMode === 'COVER'
                        ? 'bg-cyan-500/10 border-cyan-500/60 shadow-md shadow-cyan-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">COVER</span>
                      <span className="text-[9px] font-bold text-amber-400 bg-amber-500/20 px-1.5 py-0.5 rounded">
                        Full Fill
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Fills the complete tile edge-to-edge. Preserves original aspect ratio with center crop. Zero tile empty space.
                    </p>
                  </div>
                </div>

                {collage20Config.fitMode === 'FIT' && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-xs text-slate-300">Tile Neutral Fill Background:</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={collage20Config.backgroundColor}
                        onChange={(e) => setCollage20Config((prev) => ({ ...prev, backgroundColor: e.target.value }))}
                        className="w-7 h-7 rounded border border-slate-700 cursor-pointer bg-transparent"
                      />
                      <span className="text-xs font-mono text-slate-400">{collage20Config.backgroundColor}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: OUTPUT RESOLUTION & PRESETS */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" />
                    <span>3. Output Resolution Presets</span>
                  </h3>
                  <span className="text-xs font-mono font-bold text-cyan-400">
                    {currentDimensions.width} × {currentDimensions.height} px
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, resolutionPreset: 'SQUARE' }))}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      collage20Config.resolutionPreset === 'SQUARE'
                        ? 'bg-cyan-500/10 border-cyan-500/60 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs">1. Square Preset</div>
                    <div className="text-[10px] font-mono text-slate-500">2048 × 2048 px (1:1)</div>
                  </button>

                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, resolutionPreset: 'PORTRAIT' }))}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      collage20Config.resolutionPreset === 'PORTRAIT'
                        ? 'bg-cyan-500/10 border-cyan-500/60 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs">2. Portrait Preset</div>
                    <div className="text-[10px] font-mono text-slate-500">2048 × 2560 px (4:5)</div>
                  </button>

                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, resolutionPreset: 'LANDSCAPE' }))}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      collage20Config.resolutionPreset === 'LANDSCAPE'
                        ? 'bg-cyan-500/10 border-cyan-500/60 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs">3. Landscape Preset</div>
                    <div className="text-[10px] font-mono text-slate-500">2560 × 2048 px (5:4)</div>
                  </button>

                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, resolutionPreset: 'CUSTOM' }))}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      collage20Config.resolutionPreset === 'CUSTOM'
                        ? 'bg-cyan-500/10 border-cyan-500/60 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs">4. Custom Size</div>
                    <div className="text-[10px] font-mono text-slate-500">Configurable W × H</div>
                  </button>
                </div>

                {collage20Config.resolutionPreset === 'CUSTOM' && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="text-[11px] text-slate-400">Width (px):</label>
                      <input
                        type="number"
                        min={512}
                        max={4096}
                        step={64}
                        value={collage20Config.customWidth || 2048}
                        onChange={(e) =>
                          setCollage20Config((prev) => ({ ...prev, customWidth: parseInt(e.target.value) || 2048 }))
                        }
                        className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400">Height (px):</label>
                      <input
                        type="number"
                        min={512}
                        max={4096}
                        step={64}
                        value={collage20Config.customHeight || 2048}
                        onChange={(e) =>
                          setCollage20Config((prev) => ({ ...prev, customHeight: parseInt(e.target.value) || 2048 }))
                        }
                        className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Section 4: CANVAS COVERAGE & SPACING (0px Defaults) */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>4. Spacing &amp; Coverage (0px Default)</span>
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">100% Full Canvas Coverage</span>
                </div>

                <div className="space-y-3">
                  {/* Outer Padding Slider */}
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Outer Padding:</span>
                      <span className="font-mono text-cyan-400">{collage20Config.outerPadding} px (Default: 0px)</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      step={2}
                      value={collage20Config.outerPadding}
                      onChange={(e) =>
                        setCollage20Config((prev) => ({ ...prev, outerPadding: parseInt(e.target.value) }))
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  {/* Tile Gutter Slider */}
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Tile Gutter Spacing:</span>
                      <span className="font-mono text-cyan-400">{collage20Config.tileGutter} px (Default: 0px)</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      step={2}
                      value={collage20Config.tileGutter}
                      onChange={(e) =>
                        setCollage20Config((prev) => ({ ...prev, tileGutter: parseInt(e.target.value) }))
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  {/* Border Width Slider */}
                  <div>
                    <div className="flex justify-between text-xs text-slate-300 mb-1">
                      <span>Tile Border Width:</span>
                      <span className="font-mono text-cyan-400">{collage20Config.borderWidth} px (Default: 0px)</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={1}
                      value={collage20Config.borderWidth}
                      onChange={(e) =>
                        setCollage20Config((prev) => ({ ...prev, borderWidth: parseInt(e.target.value) }))
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  {/* Badges and Watermark Toggles */}
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-300">Photo Numbering (01–20):</span>
                    <button
                      onClick={() =>
                        setCollage20Config((prev) => ({ ...prev, showNumbers: !prev.showNumbers }))
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                        collage20Config.showNumbers
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {collage20Config.showNumbers ? 'Enabled (01–20)' : 'Disabled'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Section 5: EXPORT FORMAT */}
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileImage className="w-4 h-4 text-cyan-400" />
                  <span>5. Export Format</span>
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, exportFormat: 'png' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      collage20Config.exportFormat === 'png'
                        ? 'bg-emerald-500/10 border-emerald-500/60 text-emerald-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-black">PNG</div>
                    <div className="text-[9px] text-slate-500">Lossless HD</div>
                  </button>

                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, exportFormat: 'jpeg' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      collage20Config.exportFormat === 'jpeg'
                        ? 'bg-cyan-500/10 border-cyan-500/60 text-cyan-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-black">JPEG</div>
                    <div className="text-[9px] text-slate-500">Universal 95%</div>
                  </button>

                  <button
                    onClick={() => setCollage20Config((prev) => ({ ...prev, exportFormat: 'webp' }))}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      collage20Config.exportFormat === 'webp'
                        ? 'bg-purple-500/10 border-purple-500/60 text-purple-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-xs font-black">WebP</div>
                    <div className="text-[9px] text-slate-500">Next-Gen Ultra</div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Preview & 20-Photo Grid Manager Column (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* LIVE CANVAS PREVIEW PANEL */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                    <h3 className="text-sm font-bold text-white">Live Collage Preview (100% Render Sync)</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsFullscreenModalOpen(true)}
                      disabled={!rendered20Result}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors disabled:opacity-50"
                      title="Fullscreen preview"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Zoom View</span>
                    </button>
                    <button
                      onClick={() => handleDownload20()}
                      disabled={!rendered20Result || isRendering20}
                      className="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>

                {/* Mathematical Validation Metrics Header */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                    <div className="text-slate-500">GRID MODE</div>
                    <div className="text-cyan-400 font-bold mt-0.5">
                      {collage20Config.mode === 'EVEN' ? 'EVEN (4×5 Grid)' : 'ODD (5×4 Grid)'}
                    </div>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                    <div className="text-slate-500">TILE SIZE</div>
                    <div className="text-cyan-400 font-bold mt-0.5">
                      {collage20Config.mode === 'EVEN'
                        ? `${(currentDimensions.width / 4).toFixed(1)} × ${(currentDimensions.height / 5).toFixed(1)} px`
                        : `${(currentDimensions.width / 5).toFixed(1)} × ${(currentDimensions.height / 4).toFixed(1)} px`}
                    </div>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                    <div className="text-slate-500">CANVAS COVERAGE</div>
                    <div className="text-emerald-400 font-bold mt-0.5">100% Full Canvas</div>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                    <div className="text-slate-500">FILE SIZE</div>
                    <div className="text-white font-bold mt-0.5">
                      {formatFileSize(rendered20Result?.sizeBytes)}
                    </div>
                  </div>
                </div>

                {/* Visual Canvas Display Box */}
                <div className="relative min-h-[460px] max-h-[580px] bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center p-3 overflow-hidden">
                  {isRendering20 && (
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-cyan-300 font-semibold">
                        Rendering 20-Photo {collage20Config.mode} Collage ({currentDimensions.width}×{currentDimensions.height})...
                      </span>
                    </div>
                  )}

                  {error20 ? (
                    <div className="text-center p-6 space-y-3">
                      <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
                      <div className="text-sm font-bold text-amber-200">{error20}</div>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Please upload or load exactly 20 photos. The mathematical 20-tile grid cannot leave empty holes or missing cells.
                      </p>
                      <button
                        onClick={handleFillWithSamples}
                        className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                      >
                        ⚡ Auto-Fill to 20 Photos
                      </button>
                    </div>
                  ) : rendered20Result ? (
                    <img
                      src={rendered20Result.dataUrl}
                      alt="20-Photo Live Collage Preview"
                      className="max-h-[540px] w-auto object-contain mx-auto rounded shadow-2xl transition-all"
                    />
                  ) : (
                    <div className="text-center p-6 text-slate-500 text-xs">
                      <FileImage className="w-10 h-10 opacity-30 mx-auto mb-2" />
                      <span>Ready to generate 20-photo collage. Click Load Samples or Upload Photos.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 20-SLOT REORDERING & REPLACEMENT MANAGER */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-cyan-400" />
                      <span>20-Photo Slot Arrangement &amp; Order Manager</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Drag to reorder slots 01 through 20. Use arrow keys to shift positions or replace single screenshots.
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/20">
                    {photos20.length} of 20 Photos
                  </span>
                </div>

                {/* 20 Slots Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                  {Array.from({ length: 20 }).map((_, slotIdx) => {
                    const photoSrc = photos20[slotIdx];
                    const numStr = slotIdx + 1 < 10 ? `0${slotIdx + 1}` : `${slotIdx + 1}`;

                    return (
                      <div
                        key={slotIdx}
                        draggable={!!photoSrc}
                        onDragStart={() => handleDragStart(slotIdx)}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDropOnIndex(slotIdx)}
                        className={`group relative rounded-xl border p-2 flex flex-col justify-between transition-all ${
                          photoSrc
                            ? 'bg-slate-950 border-slate-800 hover:border-cyan-500/50 hover:shadow-lg'
                            : 'bg-slate-950/40 border-dashed border-slate-800/80'
                        }`}
                      >
                        {/* Slot Header Badge */}
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-mono text-[10px] font-black text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/30">
                            #{numStr}
                          </span>
                          {photoSrc && (
                            <button
                              onClick={() => handleRemovePhoto20(slotIdx)}
                              className="text-slate-500 hover:text-red-400 p-0.5 rounded transition-colors"
                              title="Remove photo"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {/* Thumbnail View */}
                        <div className="w-full h-24 bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center relative border border-slate-800/50">
                          {photoSrc ? (
                            <img
                              src={photoSrc}
                              alt={`Slot ${numStr}`}
                              className="w-full h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-600 gap-1">
                              <Upload className="w-4 h-4 opacity-40" />
                              <span className="text-[9px]">Empty Slot</span>
                            </div>
                          )}
                        </div>

                        {/* Slot Controls (Reorder & Replace) */}
                        <div className="mt-2 flex items-center justify-between gap-1 pt-1.5 border-t border-slate-800/60">
                          <button
                            onClick={() => handleMovePhoto(slotIdx, 'left')}
                            disabled={slotIdx === 0 || !photoSrc}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 transition-colors"
                            title="Move photo left"
                          >
                            <MoveLeft className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() => handleStartReplaceSlot(slotIdx)}
                            className="text-[10px] text-cyan-400 hover:text-cyan-300 font-semibold px-1 py-0.5 rounded hover:bg-cyan-500/10 transition-colors flex items-center gap-0.5"
                            title="Replace single photo"
                          >
                            <RefreshCw className="w-2.5 h-2.5" />
                            <span>Replace</span>
                          </button>

                          <button
                            onClick={() => handleMovePhoto(slotIdx, 'right')}
                            disabled={slotIdx === photos20.length - 1 || !photoSrc}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30 transition-colors"
                            title="Move photo right"
                          >
                            <MoveRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          TAB 2: STANDARD MULTI-PAGE AUTO GRID EXPORTER (Preserved)
      ======================================================================= */}
      {activeTab === 'STANDARD_AUTO' && (
        <div className="space-y-6">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-400 flex items-center justify-between">
            <span>
              ℹ️ Standard Auto-Grid Mode for multi-page batches (1 to 20 photos). For dedicated 4×5 and 5×4 grids with zero crop, use the <strong>⚡ 20-Photo Engine</strong>.
            </span>
            <button
              onClick={() => setActiveTab('20_PHOTO')}
              className="px-3 py-1 bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Switch to 20-Photo Engine
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white">Grid &amp; Watermark Settings</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-300">Layout Format:</label>
                    <select
                      value={config.layout}
                      onChange={(e) => setConfig((prev) => ({ ...prev, layout: e.target.value as CollageGrid }))}
                      className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="AUTO">SMART AUTO Balanced</option>
                      <option value="2x2">2x2 Grid (4 Photos)</option>
                      <option value="3x2">3x2 Grid (6 Photos)</option>
                      <option value="3x3">3x3 Grid (9 Photos)</option>
                      <option value="4x2">4x2 Grid (8 Photos)</option>
                      <option value="4x3">4x3 Grid (12 Photos)</option>
                      <option value="5x2">5x2 Grid (10 Photos)</option>
                      <option value="5x3">5x3 Grid (15 Photos)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-300">Custom Watermark:</label>
                    <input
                      type="text"
                      value={config.customWatermarkText}
                      onChange={(e) => setConfig((prev) => ({ ...prev, customWatermarkText: e.target.value }))}
                      className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Standard Auto Preview</h3>
                {pages[activePageIndex] && (
                  <button
                    onClick={() => handleDownloadSingleStandard()}
                    className="px-3 py-1.5 bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs"
                  >
                    Download Page
                  </button>
                )}
              </div>

              <div className="min-h-[400px] bg-slate-950 rounded-xl flex items-center justify-center p-2">
                {pages[activePageIndex] ? (
                  <img
                    src={pages[activePageIndex].dataUrl}
                    alt="Standard Collage"
                    className="max-h-[480px] w-auto object-contain rounded"
                  />
                ) : (
                  <span className="text-xs text-slate-500">No images rendered</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN PREVIEW MODAL */}
      {isFullscreenModalOpen && rendered20Result && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md p-4 sm:p-8 flex flex-col items-center justify-center animate-in fade-in duration-200"
          onClick={() => setIsFullscreenModalOpen(false)}
        >
          <div className="max-w-6xl max-h-full flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between w-full text-white text-xs px-2">
              <span className="font-bold text-cyan-300">
                ⚡ NX VERSE NITRO 20-Photo Engine — {collage20Config.mode} Mode ({rendered20Result.width}×{rendered20Result.height}px) • {rendered20Result.fitMode} Mode
              </span>
              <button
                onClick={() => setIsFullscreenModalOpen(false)}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
              >
                ✕ Close
              </button>
            </div>
            <img
              src={rendered20Result.dataUrl}
              alt="Fullscreen 20-Photo Collage"
              className="max-h-[82vh] w-auto object-contain rounded-xl border border-slate-700 shadow-2xl"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownload20('png')}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold shadow-lg"
              >
                Export Lossless PNG
              </button>
              <button
                onClick={() => handleDownload20('jpeg')}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Export JPEG
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

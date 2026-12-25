import React, { useState, useRef } from 'react';
import { TelegramUser, CollageConfig, DescriptionTier, MarketplacePlatform } from '../types';
import { SAMPLE_SCREENSHOTS } from '../data/sampleScreenshots';
import { generateCollagePages, RenderedCollagePage } from '../services/collageEngine';
import confetti from 'canvas-confetti';
import {
  Upload,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Check,
  Copy,
  Download,
  Trash2,
  Settings,
  Eye,
  ShieldCheck,
  ShoppingBag,
  RefreshCw,
  Zap,
  Info,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  AlertCircle,
} from 'lucide-react';

interface ShowcaseStudioProps {
  currentUser: TelegramUser;
  onRefreshUserData: () => void;
  onOpenBuyCredits: () => void;
}

export const ShowcaseStudio: React.FC<ShowcaseStudioProps> = ({
  currentUser,
  onRefreshUserData,
  onOpenBuyCredits,
}) => {
  // Screenshots State
  const [screenshots, setScreenshots] = useState<string[]>(
    SAMPLE_SCREENSHOTS.slice(0, 6).map((s) => s.dataUrl)
  );

  // Configuration State
  const [descriptionTier, setDescriptionTier] = useState<DescriptionTier>('TG_PRO');
  const [marketplacePlatform, setMarketplacePlatform] = useState<MarketplacePlatform>('g2g');
  const [serviceType, setServiceType] = useState<'FULL' | 'COLLAGE' | 'DESCRIPTION'>('FULL');

  // Collage Config
  const [collageConfig, setCollageConfig] = useState<CollageConfig>({
    layout: '3x2',
    borderPx: 2,
    borderColor: '#38bdf8',
    cornerRadius: 12,
    cropPhoneUI: true,
    smartAIOrdering: true,
    watermarkType: 'BOT',
    customWatermarkText: currentUser.savedWatermark || 'MyShop',
    gap: 12,
    backgroundColor: '#090d16',
  });

  // Results State
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<any>(null);
  const [renderedPages, setRenderedPages] = useState<RenderedCollagePage[]>([]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSubActive =
    currentUser.isUnlimitedAdmin ||
    currentUser.isSubActive ||
    (currentUser.remainingDays !== undefined && currentUser.remainingDays > 0) ||
    currentUser.hasActiveKey;

  // Load Preset Sample Sets
  const handleLoadSamples = (count: number) => {
    const urls = SAMPLE_SCREENSHOTS.slice(0, count).map((s) => s.dataUrl);
    setScreenshots(urls);
    if (count <= 4) setCollageConfig((prev) => ({ ...prev, layout: '2x2' }));
    else if (count <= 6) setCollageConfig((prev) => ({ ...prev, layout: '3x2' }));
    else setCollageConfig((prev) => ({ ...prev, layout: '3x3' }));
  };

  // Custom File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remaining = 60 - screenshots.length;
    const toRead: File[] = [];
    for (let i = 0; i < Math.min(fileList.length, remaining); i++) {
      const f = fileList.item(i);
      if (f) toRead.push(f);
    }

    toRead.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setScreenshots((prev) => [...prev, ev.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove Screenshot
  const removeScreenshot = (index: number) => {
    setScreenshots((prev) => prev.filter((_, i) => i !== index));
  };

  // Main Generation Handler
  const handleGenerate = async () => {
    if (screenshots.length === 0) {
      alert('Please attach at least 1 Pokémon GO screenshot.');
      return;
    }

    const isCollageService = serviceType === 'FULL' || serviceType === 'COLLAGE';
    if (isCollageService && screenshots.length > 20) {
      setErrorMessage(
        `The collage limit is 20 images. Collages can only be generated when you provide 20 or fewer images (you currently have ${screenshots.length} images selected). Please trim or remove ${screenshots.length - 20} image(s) to proceed, or select AI Description Only.`
      );
      return;
    }

    if (!isSubActive) {
      alert('🔒 Key Activation Required: Please activate an access key to unlock showcase generations.');
      onOpenBuyCredits();
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);
    try {
      // 1. Analyze with Gemini Vision via backend
      const res = await fetch('/api/showcase/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          images: screenshots,
          descriptionTier,
          marketplacePlatform,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Generation failed.');
      }

      // 2. Render Canvas Collages
      const pages = await generateCollagePages(screenshots, collageConfig, data.job?.extractedData);
      setRenderedPages(pages);
      setActivePageIndex(0);
      setGeneratedResult(data.job);

      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
      onRefreshUserData();
    } catch (err: any) {
      alert(err.message || 'Generation error.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Download Page
  const handleDownload = () => {
    const page = renderedPages[activePageIndex];
    if (!page) return;
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `PokemonGO_Collage_Page_${page.pageIndex + 1}_HD.jpg`;
    a.click();
  };

  // Copy text to clipboard
  const handleCopyText = () => {
    if (!generatedResult) return;
    const text = generatedResult.selectedDescription || generatedResult.descriptions?.[descriptionTier];
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        multiple
        accept="image/*"
        className="hidden"
      />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-black uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              Showcase Studio
            </span>
            <span className="text-xs text-slate-400">• Anti-Hallucination Verified</span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">
            Create Verified Pokémon GO Showcases
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Extract exact CP values, Shinies ✨, Legendaries 👑, and render ultra-crisp HD collages in seconds.
          </p>
        </div>

        {/* Quick presets */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold hidden lg:inline">Quick Test Presets:</span>
          <button
            onClick={() => handleLoadSamples(6)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors"
          >
            ⚡ 6 Top Cards
          </button>
          <button
            onClick={() => handleLoadSamples(8)}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold border border-cyan-500/30 transition-colors"
          >
            🌟 All 8 (With Filters)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Input & Configuration */}
        <div className="lg:col-span-5 space-y-6">
          {/* Screenshots Manager */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  Screenshots ({screenshots.length}/60)
                </h3>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-colors flex items-center space-x-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Add Photos</span>
              </button>
            </div>

            {/* Grid of uploaded screenshots */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto p-1">
              {screenshots.map((src, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-[9/16]"
                >
                  <img
                    src={src}
                    alt={`Screenshot ${idx + 1}`}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-1 left-1 bg-slate-950/80 text-cyan-400 text-[10px] font-black px-1.5 py-0.5 rounded">
                    #{idx + 1}
                  </div>
                  <button
                    onClick={() => removeScreenshot(idx)}
                    title="Remove"
                    className="absolute top-1 right-1 p-1 rounded-md bg-rose-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {/* Upload Tile if under 60 */}
              {screenshots.length < 60 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl border-2 border-dashed border-slate-800 hover:border-cyan-500/50 bg-slate-950/50 hover:bg-slate-900 flex flex-col items-center justify-center p-3 text-slate-400 aspect-[9/16] transition-all"
                >
                  <Upload className="w-5 h-5 text-slate-500 mb-1" />
                  <span className="text-[10px] font-bold text-center">Add More</span>
                </button>
              )}
            </div>
          </div>

          {/* Service & Description Tier Settings */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Service &amp; Description Tier</span>
            </h3>

            {/* Service Selection */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'FULL', label: '🎁 Full Showcase', cost: '3-8 Credits' },
                { id: 'COLLAGE', label: '🖼️ Collage Only', cost: '2 Credits' },
                { id: 'DESCRIPTION', label: '🤖 AI Description', cost: '2-7 Credits' },
              ].map((svc) => (
                <button
                  key={svc.id}
                  onClick={() => setServiceType(svc.id as any)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    serviceType === svc.id
                      ? 'bg-cyan-500/15 border-cyan-500/80 text-white shadow-md shadow-cyan-500/10'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-200">{svc.label}</div>
                  <div className="text-[10px] text-cyan-400 font-semibold mt-0.5">{svc.cost}</div>
                </button>
              ))}
            </div>

            {/* Tier Selection */}
            {serviceType !== 'COLLAGE' && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">AI Description Tier:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'BASIC', label: '⚡ Basic', desc: 'Short & Clean' },
                    { id: 'TG_PRO', label: '🔥 TG Pro', desc: 'Optimized for Telegram' },
                    { id: 'ADVANCED', label: '💎 Advanced', desc: 'Deep Marketplace Dossier' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setDescriptionTier(t.id as any)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        descriptionTier === t.id
                          ? 'bg-amber-400/15 border-amber-400/80 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-200">{t.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Marketplace Platform */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Target Marketplace:</label>
              <div className="grid grid-cols-4 gap-1.5">
                {['g2g', 'ebay', 'playerauctions', 'eldorado'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setMarketplacePlatform(p as any)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold uppercase transition-all ${
                      marketplacePlatform === p
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Collage Customizer */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Collage Styling &amp; Watermarks</span>
            </h3>

            {/* Grid Layouts */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold">Grid Layout:</label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
                {['2x2', '3x2', '3x3', '4x2', '4x3', '5x2', '5x3'].map((grid) => (
                  <button
                    key={grid}
                    onClick={() => setCollageConfig((prev) => ({ ...prev, layout: grid as any }))}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                      collageConfig.layout === grid
                        ? 'bg-cyan-500 text-slate-950 font-black'
                        : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {grid}
                  </button>
                ))}
              </div>
            </div>

            {/* Watermark Selector */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-semibold">Watermark Protection:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'BOT', label: '⚡ Bot Watermark (Included)' },
                  { id: 'CUSTOM', label: '🏷️ Custom Text (@MyShop)' },
                  { id: 'DIAGONAL', label: '🛡️ Diagonal Anti-Theft' },
                  { id: 'NONE', label: '🚫 No Watermark' },
                ].map((wm) => (
                  <button
                    key={wm.id}
                    onClick={() => setCollageConfig((prev) => ({ ...prev, watermarkType: wm.id as any }))}
                    className={`p-2 rounded-xl text-xs font-bold text-left border transition-all ${
                      collageConfig.watermarkType === wm.id
                        ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {wm.label}
                  </button>
                ))}
              </div>
              {collageConfig.watermarkType === 'CUSTOM' && (
                <input
                  type="text"
                  value={collageConfig.customWatermarkText}
                  onChange={(e) =>
                    setCollageConfig((prev) => ({ ...prev, customWatermarkText: e.target.value }))
                  }
                  placeholder="Enter watermark text (e.g. @AshStore)"
                  className="w-full mt-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              )}
            </div>

            {/* Smart Toggles */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={collageConfig.smartAIOrdering}
                  onChange={(e) =>
                    setCollageConfig((prev) => ({ ...prev, smartAIOrdering: e.target.checked }))
                  }
                  className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-500"
                />
                <span className="font-semibold">🧠 Smart AI Ordering</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={collageConfig.cropPhoneUI}
                  onChange={(e) =>
                    setCollageConfig((prev) => ({ ...prev, cropPhoneUI: e.target.checked }))
                  }
                  className="rounded border-slate-700 text-cyan-500 focus:ring-cyan-500"
                />
                <span className="font-semibold">✂️ Crop Status Bars</span>
              </label>
            </div>
          </div>

          {/* Action Button */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Access Status:</span>
              <span className="font-bold text-amber-400">
                {currentUser.isUnlimitedAdmin
                  ? '👑 Unlimited Admin Pass'
                  : isSubActive
                  ? `🟢 Active (${currentUser.remainingDays ?? 30} Days Left)`
                  : '🔒 Inactive — Key Required'}
              </span>
            </div>

            {/* 20-Image Collage Limit Banner */}
            {(screenshots.length > 20 && (serviceType === 'FULL' || serviceType === 'COLLAGE')) && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-200">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <div className="font-bold text-amber-300">Collage Limit: 20 Images Maximum</div>
                  <p className="text-[11px] leading-relaxed text-amber-200/90">
                    The collage limit is 20 images. Collages can only be generated when you provide 20 or fewer images (you currently have {screenshots.length} images).
                  </p>
                  <div className="flex items-center gap-2 pt-1.5 flex-wrap">
                    <button
                      onClick={() => {
                        setScreenshots((prev) => prev.slice(0, 20));
                        setErrorMessage(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold text-[11px] transition-colors"
                    >
                      ✂️ Trim to 20 Images
                    </button>
                    <button
                      onClick={() => {
                        setServiceType('DESCRIPTION');
                        setErrorMessage(null);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-[11px] transition-colors"
                    >
                      📝 Switch to Description Only
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2.5 text-xs text-red-200">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">{errorMessage}</div>
                <button
                  onClick={() => setErrorMessage(null)}
                  className="text-red-400 hover:text-red-200 text-xs font-bold px-1"
                >
                  ✕
                </button>
              </div>
            )}

            <button
              id="btn-generate-showcase"
              onClick={handleGenerate}
              disabled={isGenerating}
              className={`w-full py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center space-x-2 transition-all ${
                isGenerating
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black shadow-lg shadow-cyan-500/25'
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                  <span>Gemini Vision Analyzing Screenshots...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Verified Showcase</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Live HD Output & Verified Description */}
        <div className="lg:col-span-7 space-y-6">
          {/* HD Collage Viewer */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">
                  HD Collage Canvas Preview {renderedPages.length > 1 && `(Page ${activePageIndex + 1}/${renderedPages.length})`}
                </h3>
              </div>

              {renderedPages.length > 0 && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center space-x-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download HD</span>
                  </button>
                </div>
              )}
            </div>

            {/* Canvas Viewer Container */}
            <div className="relative bg-slate-950 rounded-xl border border-slate-800/80 p-3 flex items-center justify-center min-h-[380px] overflow-hidden">
              {renderedPages.length > 0 ? (
                <div className="relative max-w-full">
                  <img
                    src={renderedPages[activePageIndex].dataUrl}
                    alt="Rendered Collage"
                    className="w-full max-h-[500px] object-contain rounded-lg shadow-2xl"
                    referrerPolicy="no-referrer"
                  />
                  {renderedPages.length > 1 && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center space-x-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700">
                      <button
                        onClick={() => setActivePageIndex((prev) => Math.max(0, prev - 1))}
                        disabled={activePageIndex === 0}
                        className="text-slate-300 hover:text-white disabled:text-slate-600"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold text-cyan-400">
                        {activePageIndex + 1} / {renderedPages.length}
                      </span>
                      <button
                        onClick={() => setActivePageIndex((prev) => Math.min(renderedPages.length - 1, prev + 1))}
                        disabled={activePageIndex === renderedPages.length - 1}
                        className="text-slate-300 hover:text-white disabled:text-slate-600"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center p-8 space-y-3">
                  <Layers className="w-12 h-12 text-slate-700 mx-auto" />
                  <p className="text-sm font-semibold text-slate-400">
                    Your generated HD Collage will render here
                  </p>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto">
                    Click "Generate Verified Showcase" to process screenshots with Gemini Flash Vision and high-resolution canvas layout.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Verified Description & Marketplace Listing Output */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  Verified AI Description ({descriptionTier} Tier)
                </h3>
              </div>

              {generatedResult && (
                <button
                  onClick={handleCopyText}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1.5 border border-slate-700 transition-colors"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedText ? 'Copied!' : 'Copy Listing'}</span>
                </button>
              )}
            </div>

            {/* Description Text Container */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 min-h-[220px]">
              {generatedResult ? (
                <pre className="text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                  {generatedResult.selectedDescription || generatedResult.descriptions?.[descriptionTier]}
                </pre>
              ) : (
                <div className="text-center p-8 space-y-2">
                  <Sparkles className="w-8 h-8 text-slate-700 mx-auto" />
                  <p className="text-xs text-slate-500">
                    AI description strictly bounded to visible screenshot evidence will appear here.
                  </p>
                </div>
              )}
            </div>

            {/* Anti-Hallucination Evidence Checklist */}
            {generatedResult?.extractedData && (
              <div className="bg-slate-950/70 rounded-xl border border-slate-800/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Visible Evidence Checklist
                  </span>
                  <span className="text-[10px] text-slate-400">Strict Anti-Hallucination Active</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Stardust</span>
                    <span className="font-bold text-rose-400">
                      {generatedResult.extractedData.stardust ? `⭐ ${generatedResult.extractedData.stardust.toLocaleString()}` : 'Not visible'}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Trainer Level</span>
                    <span className="font-bold text-amber-400">
                      {generatedResult.extractedData.trainerLevel ? `Lvl ${generatedResult.extractedData.trainerLevel}` : 'Not visible'}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Shiny Legendaries</span>
                    <span className="font-bold text-cyan-400">
                      {generatedResult.extractedData.shinyLegendaryPokemon?.length || 0} Visible
                    </span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Search Filter Count</span>
                    <span className="font-bold text-indigo-400">
                      {generatedResult.extractedData.searchFilters?.[0]?.count ? `${generatedResult.extractedData.searchFilters[0].count} Verified` : 'None'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

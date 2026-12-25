import React, { useState, useEffect } from 'react';
import { TelegramUser } from './types';
import { Navbar } from './components/Navbar';
import { TelegramBotSimulator } from './components/TelegramBotSimulator';
import { ShowcaseStudio } from './components/ShowcaseStudio';
import { CollageLab } from './components/CollageLab';
import { MarketplaceDesk } from './components/MarketplaceDesk';
import { AdminCenter } from './components/AdminCenter';
import { PaymentModal } from './components/PaymentModal';
import { UserAccountModal } from './components/UserAccountModal';
import { GuideModal } from './components/GuideModal';
import { Download, FolderArchive, CheckCircle2, Loader2, Code2, Sparkles, Terminal } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'bot' | 'studio' | 'collage' | 'marketplace' | 'admin' | 'guide'>('bot');
  const [allUsers, setAllUsers] = useState<TelegramUser[]>([]);
  const [currentUser, setCurrentUser] = useState<TelegramUser | null>(null);

  // Modals
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // ZIP Download State
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [zipMeta, setZipMeta] = useState<{ sizeKb: number; fileCount: number; uncompressedKb: number }>({
    sizeKb: 162,
    fileCount: 26,
    uncompressedKb: 650,
  });

  // Fetch live zip metadata
  useEffect(() => {
    fetch('/api/source-code-meta')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.sizeKb) {
          setZipMeta({
            sizeKb: data.sizeKb,
            fileCount: data.fileCount || 26,
            uncompressedKb: data.uncompressedKb || 650,
          });
        }
      })
      .catch(() => {});
  }, []);

  // Robust In-Browser Blob Download Function
  const handleDownloadZip = async () => {
    try {
      setIsDownloadingZip(true);
      // Fetch directly from the same-origin app endpoint inside the preview session
      const response = await fetch('/api/download-source-zip', {
        headers: { 'Cache-Control': 'no-cache' },
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'pokemon_go_showcase_bot.zip';
      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }, 2000);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 5000);
    } catch (err: any) {
      console.error('Direct blob download failed, attempting window fallback:', err);
      // Fallback: direct browser navigation to endpoint
      window.location.href = '/api/download-source-zip';
    } finally {
      setIsDownloadingZip(false);
    }
  };

  // Load all users from backend
  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      setAllUsers(data);
      if (!currentUser && data.length > 0) {
        // Default to Ash Ketchum (regular user) or first user
        setCurrentUser(data[0]);
      } else if (currentUser) {
        const updated = data.find((u: TelegramUser) => u.id === currentUser.id);
        if (updated) setCurrentUser(updated);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleTabChange = (tab: 'bot' | 'studio' | 'collage' | 'marketplace' | 'admin' | 'guide') => {
    if (tab === 'guide') {
      setIsGuideOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-xs">
        Loading X-VERSE NITRO v.04 Environment...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Preview Bar with Prominent Top-Left Source ZIP Download Button */}
      <aside aria-label="Preview and source code downloads" className="bg-slate-900 border-b border-indigo-500/40 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2.5 z-50 shadow-md">
        {/* Top-Left Corner: Source ZIP Download Button */}
        <div className="flex items-center space-x-3 flex-wrap gap-y-1">
          <button
            id="btn-top-preview-download-source-zip"
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            title={`Download full bot source code archive (.ZIP - ${zipMeta.sizeKb} KB, ${zipMeta.fileCount} files uncompressed > ${zipMeta.uncompressedKb} KB)`}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:via-purple-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-lg shadow-indigo-600/30 border border-indigo-400/50 active:scale-95 transition-all cursor-pointer"
          >
            {isDownloadingZip ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : downloadSuccess ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            ) : (
              <FolderArchive className="w-4 h-4 text-cyan-200" />
            )}
            <span className="tracking-wide">
              {isDownloadingZip
                ? 'Downloading Full Source...'
                : downloadSuccess
                ? '✅ Source ZIP Downloaded!'
                : '📦 Download Full Source (.ZIP)'}
            </span>
            <span className="bg-slate-950/70 text-cyan-300 px-1.5 py-0.5 rounded text-[10px] font-mono border border-cyan-400/30">
              {zipMeta.sizeKb} KB • {zipMeta.fileCount} Files
            </span>
          </button>

          <div className="hidden md:flex items-center text-slate-300 text-xs gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-300 font-medium">
              Complete Bot Code: <code className="text-cyan-300 font-mono text-[11px]">telegram_bot.py</code>, <code className="text-indigo-300 font-mono text-[11px]">server.ts</code>, React UI &amp; Gemini Vision
            </span>
          </div>
        </div>

        {/* Top-Right Corner Indicators */}
        <div className="flex items-center space-x-3 text-xs text-slate-400 ml-auto">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-300 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800 font-mono text-[11px]">
            <Terminal className="w-3 h-3 text-cyan-400" />
            Port 3000 • Polling Active
          </span>
          <button
            onClick={() => setIsGuideOpen(true)}
            className="text-cyan-400 hover:text-cyan-300 underline font-medium cursor-pointer"
          >
            📖 Bot Manual
          </button>
        </div>
      </aside>

      {/* Navigation Header */}
      <Navbar
        currentUser={currentUser}
        allUsers={allUsers}
        onSelectUser={setCurrentUser}
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        onOpenBuyCredits={() => setIsPaymentOpen(true)}
        onOpenDailyBonus={() => {
          // Open Bot tab to trigger daily bonus in chat
          setActiveTab('bot');
        }}
        onOpenAccount={() => setIsAccountOpen(true)}
        onDownloadSourceZip={handleDownloadZip}
        isDownloadingZip={isDownloadingZip}
        zipSizeKb={zipMeta.sizeKb}
        zipFileCount={zipMeta.fileCount}
      />

      {/* Main View Area */}
      <main className="flex-1 pb-16">
        {activeTab === 'bot' && (
          <TelegramBotSimulator
            currentUser={currentUser}
            onRefreshUserData={fetchUsers}
            onOpenBuyCredits={() => setIsPaymentOpen(true)}
            onOpenAccount={() => setIsAccountOpen(true)}
            onNavigateTab={handleTabChange}
          />
        )}

        {activeTab === 'studio' && (
          <ShowcaseStudio
            currentUser={currentUser}
            onRefreshUserData={fetchUsers}
            onOpenBuyCredits={() => setIsPaymentOpen(true)}
          />
        )}

        {activeTab === 'collage' && (
          <CollageLab currentUser={currentUser} />
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceDesk currentUser={currentUser} />
        )}

        {activeTab === 'admin' && (
          <AdminCenter currentUser={currentUser} onRefreshUserData={fetchUsers} />
        )}
      </main>

      {/* Modals */}
      <PaymentModal
        currentUser={currentUser}
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        onPaymentSubmitted={() => {
          fetchUsers();
        }}
      />

      <UserAccountModal
        currentUser={currentUser}
        allUsers={allUsers}
        onSelectUser={setCurrentUser}
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        onRefreshUserData={fetchUsers}
      />

      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}

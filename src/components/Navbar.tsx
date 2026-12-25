import React from 'react';
import { TelegramUser } from '../types';
import { Sparkles, Shield, Key, Crown, Bot, Terminal, Sliders, BookOpen, Layers, ShoppingBag, Download } from 'lucide-react';

interface NavbarProps {
  currentUser: TelegramUser;
  allUsers: TelegramUser[];
  onSelectUser: (user: TelegramUser) => void;
  activeTab: 'bot' | 'studio' | 'collage' | 'marketplace' | 'admin' | 'guide';
  onSelectTab: (tab: 'bot' | 'studio' | 'collage' | 'marketplace' | 'admin' | 'guide') => void;
  onOpenBuyCredits: () => void;
  onOpenDailyBonus: () => void;
  onOpenAccount: () => void;
  onDownloadSourceZip?: () => void;
  isDownloadingZip?: boolean;
  zipSizeKb?: number;
  zipFileCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allUsers,
  onSelectUser,
  activeTab,
  onSelectTab,
  onOpenBuyCredits,
  onOpenDailyBonus,
  onOpenAccount,
  onDownloadSourceZip,
  isDownloadingZip,
  zipSizeKb = 158,
  zipFileCount = 26,
}) => {
  const isAdmin = currentUser.isUnlimitedAdmin;
  const isSubActive = isAdmin || currentUser.isSubActive || (currentUser.remainingDays !== undefined && currentUser.remainingDays > 0) || currentUser.hasActiveKey;
  const remainingDays = currentUser.remainingDays ?? 30;

  return (
    <header className="bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Logo + Top-Left Download Action */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectTab('bot')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-amber-400 p-[2px] shadow-lg shadow-cyan-500/20 flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <span className="text-xl font-black bg-gradient-to-r from-amber-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">⚡</span>
                </div>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                    X-VERSE NITRO
                    <span className="text-xs px-2 py-0.5 rounded-md font-black bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                      v.04
                    </span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                  AI-Powered Pokémon GO Showcase &amp; Marketplace Studio
                </p>
              </div>
            </div>

            {/* Top-Left Download Source ZIP Button */}
            {onDownloadSourceZip && (
              <button
                id="navbar-top-left-download-zip"
                onClick={onDownloadSourceZip}
                disabled={isDownloadingZip}
                title={`Download Full Project Source Code (.ZIP - ${zipSizeKb} KB)`}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md shadow-indigo-500/20 border border-indigo-400/40 transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <Download className={`w-3.5 h-3.5 text-cyan-200 ${isDownloadingZip ? 'animate-bounce' : ''}`} />
                <span>{isDownloadingZip ? 'Downloading...' : 'Source ZIP'}</span>
                <span className="bg-black/40 px-1.5 py-0.5 rounded text-[10px] text-cyan-300 font-mono font-bold">{zipSizeKb} KB</span>
              </button>
            )}
          </div>

          {/* Navigation Views */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              id="nav-tab-bot"
              onClick={() => onSelectTab('bot')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'bot'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Telegram Bot</span>
            </button>

            <button
              id="nav-tab-studio"
              onClick={() => onSelectTab('studio')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'studio'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Showcase Studio</span>
            </button>

            <button
              id="nav-tab-collage"
              onClick={() => onSelectTab('collage')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'collage'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>20-Photo Engine</span>
              <span className="text-[9px] px-1 py-0.2 rounded font-black bg-cyan-400/20 text-cyan-300 border border-cyan-400/40">20</span>
            </button>

            <button
              id="nav-tab-marketplace"
              onClick={() => onSelectTab('marketplace')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'marketplace'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Marketplace</span>
            </button>

            <button
              id="nav-tab-admin"
              onClick={() => onSelectTab('admin')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20 font-bold'
                  : 'text-amber-400/80 hover:text-amber-300 hover:bg-amber-400/10'
              }`}
            >
              <Crown className="w-4 h-4 text-amber-400" />
              <span>Admin Center</span>
            </button>

            <button
              id="nav-tab-guide"
              onClick={() => onSelectTab('guide')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'guide'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Guide</span>
            </button>
          </nav>

          {/* Right Action Pill: Key Access Status & User Switcher */}
          <div className="flex items-center space-x-2.5">
            {/* Download Source Code ZIP Button */}
            <button
              id="btn-download-source-zip"
              onClick={onDownloadSourceZip}
              disabled={isDownloadingZip}
              title={`Download Full Bot Source Code as .zip (Latest Build, ${zipSizeKb} KB)`}
              className="flex items-center space-x-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-indigo-950/70 border border-indigo-500/50 text-indigo-300 hover:bg-indigo-900/80 hover:border-indigo-400 text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <Download className={`w-3.5 h-3.5 text-indigo-400 shrink-0 ${isDownloadingZip ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">{isDownloadingZip ? 'Downloading...' : 'Source ZIP'}</span>
              <span className="sm:hidden">ZIP</span>
            </button>

            {/* Key Subscription Status Badge */}
            <div
              id="user-key-status-badge"
              onClick={onOpenBuyCredits}
              title={isAdmin ? 'Admin Master Account' : isSubActive ? 'Subscription Active' : 'Click to Activate Key'}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${
                isAdmin
                  ? 'bg-gradient-to-r from-amber-500/20 to-indigo-500/20 border-amber-400/40 text-amber-300'
                  : isSubActive
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 hover:border-emerald-500/70'
                  : 'bg-rose-950/30 border-rose-500/40 text-rose-300 hover:border-rose-500/70 animate-pulse'
              }`}
            >
              <Key className={`w-3.5 h-3.5 ${isAdmin ? 'text-amber-400' : isSubActive ? 'text-emerald-400' : 'text-rose-400'}`} />
              <span className="text-xs font-black tracking-wide">
                {isAdmin
                  ? '👑 Unlimited Admin'
                  : isSubActive
                  ? `🟢 Active (${remainingDays}d)`
                  : '🔒 Inactive'}
              </span>
              {!isAdmin && !isSubActive && (
                <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-bold">
                  + Activate
                </span>
              )}
            </div>

            {/* User Switcher Dropdown */}
            <div className="relative group">
              <button
                id="user-profile-btn"
                onClick={onOpenAccount}
                className="flex items-center space-x-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-slate-600 transition-colors text-slate-200"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-500/30 border border-indigo-400 flex items-center justify-center text-xs font-bold text-indigo-300">
                  {isAdmin ? '👑' : currentUser.displayName.charAt(0)}
                </div>
                <span className="text-xs font-semibold max-w-[90px] truncate hidden sm:block">
                  {currentUser.displayName}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="md:hidden flex items-center justify-around bg-slate-950 border-t border-slate-800/80 py-2 px-2">
        <button
          onClick={() => onSelectTab('bot')}
          className={`flex flex-col items-center text-[10px] font-bold ${
            activeTab === 'bot' ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <Bot className="w-4 h-4 mb-0.5" />
          Bot
        </button>
        <button
          onClick={() => onSelectTab('studio')}
          className={`flex flex-col items-center text-[10px] font-bold ${
            activeTab === 'studio' ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <Sparkles className="w-4 h-4 mb-0.5" />
          Studio
        </button>
        <button
          onClick={() => onSelectTab('collage')}
          className={`flex flex-col items-center text-[10px] font-bold ${
            activeTab === 'collage' ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <Layers className="w-4 h-4 mb-0.5" />
          Collage
        </button>
        <button
          onClick={() => onSelectTab('marketplace')}
          className={`flex flex-col items-center text-[10px] font-bold ${
            activeTab === 'marketplace' ? 'text-cyan-400' : 'text-slate-400'
          }`}
        >
          <ShoppingBag className="w-4 h-4 mb-0.5" />
          Market
        </button>
        <button
          onClick={() => onSelectTab('admin')}
          className={`flex flex-col items-center text-[10px] font-bold ${
            activeTab === 'admin' ? 'text-amber-400' : 'text-slate-400'
          }`}
        >
          <Crown className="w-4 h-4 mb-0.5" />
          Admin
        </button>
      </div>
    </header>
  );
};

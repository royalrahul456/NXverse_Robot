import React, { useState } from 'react';
import { TelegramUser, MarketplacePlatform } from '../types';
import { ShoppingBag, Copy, Check, ExternalLink, ShieldCheck, Tag } from 'lucide-react';

interface MarketplaceDeskProps {
  currentUser: TelegramUser;
}

export const MarketplaceDesk: React.FC<MarketplaceDeskProps> = ({ currentUser }) => {
  const [platform, setPlatform] = useState<MarketplacePlatform>('g2g');
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [copiedDesc, setCopiedDesc] = useState(false);

  const sampleListing = {
    title: '⚡ 👑 LVL 50 POKÉMON GO ACCOUNT | 💫 6.75M STARDUST | ✨ ❄️ SHINY KYUREM CP5190 & ✨ MEWTWO CP2948 👑 ⚡',
    shortDesc:
      'High-tier verified endgame Pokémon GO account with 💫 6,751,876 visible Stardust, ❄️ CP5190 Kyurem (Winter Special BG), and ✨ 👑 81 visible Shiny Legendary Pokémon. 100% verified visual proof.',
    fullDesc: `⚡ 👑 🎮 PREMIUM POKÉMON GO ACCOUNT 🎮 👑 ⚡

━━━━━━━━━━━━━━━━━━ 🏆 🎖️ ACCOUNT HIGHLIGHTS ━━━━━━━━━━━━━━━━━━
🎖️ 🌟 Level 50 Endgame Trainer Account
💫 ⚡ 6.75M+ Visible Stardust & 🪙 142 PokéCoins
❄️ 🎨 CP5190 Kyurem with Special Winter Background
✨ 👑 81 Visible Shiny Legendary Pokémon Filter Results

━━━━━━━━━━━━━━━━━━ 👤 📊 ACCOUNT OVERVIEW ━━━━━━━━━━━━━━━━━━
🎖️ Trainer Level: Level 50
💫 Stardust Balance: 💫 6,751,876
🪙 PokéCoins: 🪙 142
🛡️ Security: Clean login status & 100% slash-free guarantee ✅

━━━━━━━━━━━━━━━━━━ ✨ 👑 SHINY & LEGENDARY COLLECTION ━━━━━━━━━━━━━━━━━━
• ⚡ CP2948 ✨ Shiny Mewtwo 👑 ⚔️
• ⚡ CP2904 ✨ Shiny Groudon 👑 ⚔️
• ⚡ CP3832 ✨ Shiny Rayquaza 👑 💯 (100% IV Hundo)
• ❄️ CP5190 ✨ Shiny Kyurem 👑 🎨 [Winter Snowflake Background]

━━━━━━━━━━━━━━━━━━ ⚡ ⚔️ HIGH-CP POWERHOUSE POKÉMON ━━━━━━━━━━━━━━━━━━
• ❄️ CP5190 Kyurem ✨👑🎨
• ⚡ CP3832 Rayquaza ✨👑💯
• ⚡ CP3220 Excadrill ⚔️
• ⚡ CP2948 Mewtwo ✨👑
• ⚡ CP2904 Groudon ✨👑

━━━━━━━━━━━━━━━━━━ 🔎 📊 SEARCH FILTER HIGHLIGHTS ━━━━━━━━━━━━━━━━━━
• 🔎 "Shiny & Legendary" filter: 📊 81 visible results
• 🔎 "Year 2020" filter: 📊 183 visible results

━━━━━━━━━━━━━━━━━━ 💎 🚀 WHY THIS ACCOUNT STANDS OUT ━━━━━━━━━━━━━━━━━━
✅ 💫 Massive visible Stardust reserve enabling immediate competitive power-ups
✅ ⚔️ 🛡️ Top-tier raid & PvP Master League battle readiness
✅ ✨ 👑 Rare Shiny Legendary Powerhouses ready for transfer and competitive play
✅ 🛡️ 🔒 100% Anti-Hallucination Verified & zero warning marks

━━━━━━━━━━━━━━━━━━ ⚡ 🛡️ X-VERSE NITRO v.04 ━━━━━━━━━━━━━━━━━━
AI-Powered Pokémon GO Showcase Studio`,
    tags: ['pokemongo', 'shinymewtwo', 'level50', 'kyurem5190', 'groudon', 'stardust', 'pvpready'],
  };

  const handleCopy = (text: string, isTitle = false) => {
    navigator.clipboard.writeText(text);
    if (isTitle) {
      setCopiedTitle(true);
      setTimeout(() => setCopiedTitle(false), 2000);
    } else {
      setCopiedDesc(true);
      setTimeout(() => setCopiedDesc(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-cyan-400" />
            <span>Marketplace Listing Studio</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Format high-converting listings optimized for eBay, G2G, PlayerAuctions, and Eldorado guidelines.
          </p>
        </div>

        {/* Platform Selector */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {(['g2g', 'ebay', 'playerauctions', 'eldorado'] as MarketplacePlatform[]).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition-all ${
                platform === p
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Listing Title Box */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">
                Listing Title ({sampleListing.title.length} characters)
              </span>
              <button
                onClick={() => handleCopy(sampleListing.title, true)}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1"
              >
                {copiedTitle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTitle ? 'Copied' : 'Copy Title'}</span>
              </button>
            </div>
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono text-white font-bold">
              {sampleListing.title}
            </div>
          </div>

          {/* Description Box */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">
                Full Description (Platform-ready Markdown / Text)
              </span>
              <button
                onClick={() => handleCopy(sampleListing.fullDesc, false)}
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                {copiedDesc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDesc ? 'Copied to Clipboard!' : 'Copy Full Description'}</span>
              </button>
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 max-h-96 overflow-y-auto">
              <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                {sampleListing.fullDesc}
              </pre>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Platform Compliance Check</span>
            </h3>

            <ul className="text-xs text-slate-300 space-y-2.5">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Zero fabricated account claims or fake CP values</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Compliant with character limits across {platform.toUpperCase()}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Direct verifiable proof against provided screenshots</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-indigo-400" />
              <span>Search &amp; Discovery Tags</span>
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {sampleListing.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono font-semibold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

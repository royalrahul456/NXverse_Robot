import React from 'react';
import { BookOpen, Sparkles, ShieldCheck, Check, Layers, Image as ImageIcon, Terminal, CreditCard, Crop, Tag } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white text-lg font-bold"
        >
          ✕
        </button>

        <div>
          <span className="text-xs font-black uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            Official Documentation
          </span>
          <h2 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
            <span>📖</span> X-VERSE NITRO Guide
          </h2>
          <p className="text-xs text-slate-400">
            X-VERSE NITRO v.04 — Commands, pricing, watermark options &amp; HD tips.
          </p>
        </div>

        <div className="space-y-4 text-xs text-slate-300">
          {/* Commands Overview */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span>General Commands</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-400 font-mono text-[11px]">
              <div><code className="text-cyan-300">/start</code> – Open main menu</div>
              <div><code className="text-cyan-300">/ping</code> – Response latency &amp; system health</div>
              <div><code className="text-cyan-300">/account</code> – Profile, balance, saved watermark</div>
              <div><code className="text-cyan-300">/credits</code> – Check credits &amp; request UPI recharge</div>
              <div><code className="text-cyan-300">/pricing</code> – Current credit costs</div>
              <div><code className="text-cyan-300">/feedback</code> – Send feedback to the owner</div>
              <div><code className="text-cyan-300">/id</code> – Show your Telegram ID</div>
            </div>
          </div>

          {/* Services & Free Trial */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Services &amp; Free Trial</span>
            </h3>
            <ul className="space-y-1 text-slate-400 list-disc pl-4">
              <li><b>Full Showcase</b> – HD collage + AI description together (3, 5, or 8 credits)</li>
              <li><b>Collage Only</b> – Ultra-sharp HD collage without description (supports up to 60 screenshots)</li>
              <li><b>Description Only</b> – Description from screenshots or a ready-made collage (2, 4, or 7 credits)</li>
              <li><b>Marketplace Listing</b> – eBay, G2G, PlayerAuctions, Eldorado formatted copy (3 credits)</li>
            </ul>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium">
              🎁 <b>Free Trial:</b> The first 1 successful generation per user is 100% free!
            </div>
          </div>

          {/* Showcase Session Commands */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Showcase Commands</span>
            </h3>
            <div className="space-y-1 font-mono text-[11px] text-slate-300">
              <div><code className="text-indigo-300">/new</code> – Start a new showcase session</div>
              <div><code className="text-indigo-300">/done</code> – Finish uploading &amp; generate showcase</div>
              <div><code className="text-indigo-300">/cancel</code> – Cancel current active action</div>
            </div>
          </div>

          {/* Pro Crop & Watermarks */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-emerald-400" />
              <span>Pro Options &amp; Watermarks</span>
            </h3>
            <ul className="space-y-1.5 text-slate-400">
              <li><Crop className="w-3.5 h-3.5 inline mr-1 text-cyan-400" /> <b>Crop Phone UI:</b> Removes top status bars and bottom navigation bars (+1 credit).</li>
              <li><code className="text-emerald-300">/setwatermark YourText</code> – Save a custom watermark to your profile (+1 credit).</li>
              <li><code className="text-emerald-300">/clearwatermark</code> – Remove saved custom watermark.</li>
              <li><b>Diagonal Protected Watermark:</b> Overlay translucent diagonal anti-theft text across the collage (+2 credits).</li>
            </ul>
          </div>

          {/* Tips */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              <span>Pro Tips (HD &amp; Output Quality)</span>
            </h3>
            <ul className="space-y-1.5 text-slate-400">
              <li className="text-amber-300 font-semibold">⚠️ <b>CRITICAL: Do NOT upload pictures in collage format! Upload each single screenshot individually, otherwise the bot is not able to give you a clear and actual output.</b></li>
              <li>🖼 <b>HD Tip:</b> Send screenshots as File/Document when possible — Telegram compresses normal photos.</li>
              <li>💳 <b>Recharge Tip:</b> After UPI payment (UPI ID: <code>xversenitro@upi</code>, 1 Credit = ₹5), upload the payment screenshot to get your balance verified and updated immediately!</li>
            </ul>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
        >
          Got it, Close Guide
        </button>
      </div>
    </div>
  );
};

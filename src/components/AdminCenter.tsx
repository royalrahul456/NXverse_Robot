import React, { useState, useEffect } from 'react';
import { TelegramUser, ActivationKey, BroadcastLog } from '../types';
import confetti from 'canvas-confetti';
import {
  Crown,
  Key,
  Users,
  Megaphone,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Plus,
  Sliders,
  ShieldAlert,
  Sparkles,
  Layers,
  Download,
  Copy,
  Check,
  Trash2,
  RefreshCw,
  Send,
  Zap,
} from 'lucide-react';

interface AdminCenterProps {
  currentUser: TelegramUser;
  onRefreshUserData: () => void;
}

export const AdminCenter: React.FC<AdminCenterProps> = ({ currentUser, onRefreshUserData }) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'keys' | 'users' | 'broadcast'>('generate');
  const [allUsers, setAllUsers] = useState<TelegramUser[]>([]);
  const [keysList, setKeysList] = useState<ActivationKey[]>([]);
  const [keyStats, setKeyStats] = useState({ total: 0, unused: 0, active: 0, expired: 0 });
  const [isLoading, setIsLoading] = useState(false);

  // Key Generation State
  const [durationPreset, setDurationPreset] = useState<'10' | '20' | '30' | 'custom'>('20');
  const [customDays, setCustomDays] = useState<number>(15);
  const [keyNote, setKeyNote] = useState<string>('');
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [generatedKeyResult, setGeneratedKeyResult] = useState<ActivationKey | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Key Filter & Search
  const [keyFilter, setKeyFilter] = useState<'ALL' | 'UNUSED' | 'ACTIVE' | 'EXPIRED'>('ALL');
  const [searchKeyQuery, setSearchKeyQuery] = useState('');

  // User Filter & Search
  const [searchUserQuery, setSearchUserQuery] = useState('');

  // Broadcast State
  const [broadcastText, setBroadcastText] = useState(
    '🚀 X-VERSE NITRO: Key-based activation is now live! Use /account to check your active pass or /activate <KEY>.'
  );
  const [broadcastTarget, setBroadcastTarget] = useState('ALL');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  // Fetch all admin data
  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [keysRes, usersRes] = await Promise.all([
        fetch('/api/keys'),
        fetch('/api/users'),
      ]);

      const keysData = await keysRes.json();
      const usersData = await usersRes.json();

      if (keysData.keys) {
        setKeysList(keysData.keys);
        setKeyStats(keysData.stats || { total: 0, unused: 0, active: 0, expired: 0 });
      }
      if (Array.isArray(usersData)) {
        setAllUsers(usersData);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // Handle Admin Key Generation ("/genkey")
  const handleGenerateKey = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const days = durationPreset === 'custom' ? customDays : parseInt(durationPreset, 10);
    if (isNaN(days) || days <= 0) {
      alert('Please specify a valid number of days.');
      return;
    }

    setIsGeneratingKey(true);
    try {
      const res = await fetch('/api/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminUserId: currentUser.id,
          durationDays: days,
          note: keyNote.trim() || `${days} Days Pass`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to generate key.');
        return;
      }

      setGeneratedKeyResult(data.key);
      setKeyNote('');
      confetti({ particleCount: 70, spread: 60 });
      loadAdminData();
      onRefreshUserData();
    } catch (err: any) {
      alert(err.message || 'Network error while generating key.');
    } finally {
      setIsGeneratingKey(false);
    }
  };

  // Quick Generate for a specific user
  const handleQuickGenForUser = async (targetUser: TelegramUser) => {
    const daysStr = prompt(`Generate activation key for @${targetUser.username || targetUser.displayName}.\nEnter number of days:`, '30');
    if (!daysStr) return;
    const days = parseInt(daysStr, 10);
    if (isNaN(days) || days <= 0) {
      alert('Invalid days number.');
      return;
    }

    try {
      const res = await fetch('/api/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminUserId: currentUser.id,
          durationDays: days,
          note: `Dedicated for ${targetUser.displayName} (@${targetUser.username})`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setGeneratedKeyResult(data.key);
        setActiveTab('generate');
        confetti({ particleCount: 60, spread: 50 });
        loadAdminData();
      } else {
        alert(data.error || 'Failed to generate key.');
      }
    } catch {
      alert('Error generating key.');
    }
  };

  // Revoke / Expire a Key
  const handleRevokeKey = async (keyCode: string) => {
    if (!confirm(`Are you sure you want to revoke key ${keyCode}?`)) return;

    try {
      const res = await fetch('/api/keys/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminUserId: currentUser.id,
          keyCode,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(`Key ${keyCode} revoked successfully.`);
        loadAdminData();
        onRefreshUserData();
      } else {
        alert(data.error || 'Revoke failed.');
      }
    } catch {
      alert('Error revoking key.');
    }
  };

  // Handle Broadcast Send
  const handleExecuteBroadcast = async () => {
    if (!broadcastText.trim()) return;
    setIsBroadcasting(true);
    try {
      const res = await fetch('/api/broadcast/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminUserId: currentUser.id,
          messageText: broadcastText,
          targetFilter: broadcastTarget,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        confetti({ particleCount: 80, spread: 60 });
        alert(data.summary || 'Broadcast notification dispatched!');
      } else {
        alert(data.error || 'Broadcast failed.');
      }
    } catch {
      alert('Network error while broadcasting.');
    } finally {
      setIsBroadcasting(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Filter keys
  const filteredKeys = keysList.filter((k) => {
    if (keyFilter !== 'ALL' && k.status !== keyFilter) return false;
    if (!searchKeyQuery) return true;
    const q = searchKeyQuery.toLowerCase();
    return (
      k.keyCode.toLowerCase().includes(q) ||
      (k.activatedByUsername && k.activatedByUsername.toLowerCase().includes(q)) ||
      (k.activatedByTelegramId && k.activatedByTelegramId.includes(q)) ||
      (k.note && k.note.toLowerCase().includes(q))
    );
  });

  // Filter users
  const filteredUsers = allUsers.filter((u) => {
    if (!searchUserQuery) return true;
    const q = searchUserQuery.toLowerCase();
    return (
      u.displayName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.telegramId.includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 rounded-2xl border border-amber-500/30 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-black uppercase px-2 py-0.5 rounded bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center gap-1">
              <Crown className="w-3.5 h-3.5" />
              Admin Key Center
            </span>
            <span className="text-xs text-slate-400">• Master Subscription System</span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">
            X-VERSE NITRO Key Generation &amp; Access Control
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Issue unique activation keys with <code>/genkey</code>, audit key status, manage durations, and monitor subscribers.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <a
            id="btn-admin-download-source-zip"
            href="/api/download-source-zip"
            download="pokemon_go_showcase_bot.zip"
            title="Download Full Bot Source Code (.ZIP)"
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:via-purple-500 hover:to-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/30 border border-indigo-400/40 cursor-pointer active:scale-95"
          >
            <Download className="w-4 h-4 text-cyan-200" />
            <span>Download Source (.ZIP)</span>
            <span className="bg-black/40 px-1.5 py-0.5 rounded text-[10px] text-cyan-300 font-mono font-bold">
              Full Package
            </span>
          </a>

          {/* Admin Badge */}
          <div className="bg-slate-950/90 border border-amber-400/40 rounded-xl px-4 py-2.5 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center text-base">
              👑
            </div>
            <div>
              <div className="text-xs font-bold text-amber-300">Admin Account</div>
              <div className="text-[11px] font-mono text-white">Full Key Authority</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="text-slate-400 text-xs font-semibold">Registered Users</div>
          <div className="text-xl font-black text-white mt-1">{allUsers.length}</div>
          <div className="text-[10px] text-emerald-400 mt-0.5">🟢 Verified Accounts</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="text-slate-400 text-xs font-semibold">Total Keys Generated</div>
          <div className="text-xl font-black text-amber-400 mt-1">{keyStats.total}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Database Backed</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="text-slate-400 text-xs font-semibold">Unused Available Keys</div>
          <div className="text-xl font-black text-cyan-400 mt-1">{keyStats.unused}</div>
          <div className="text-[10px] text-cyan-400/80 mt-0.5">Ready for Activation</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="text-slate-400 text-xs font-semibold">Active Subscriptions</div>
          <div className="text-xl font-black text-emerald-400 mt-1">{keyStats.active}</div>
          <div className="text-[10px] text-emerald-400/80 mt-0.5">Live User Access</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="text-slate-400 text-xs font-semibold">Expired / Revoked</div>
          <div className="text-xl font-black text-rose-400 mt-1">{keyStats.expired}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Deactivated</div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="text-slate-400 text-xs font-semibold">Gemini AI Vision</div>
          <div className="text-xl font-black text-cyan-400 mt-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Online
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">gemini-3.7-flash</div>
        </div>
      </div>

      {/* Admin Module Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 overflow-x-auto">
        {[
          { id: 'generate', label: '🔑 Key Generator (/genkey)', icon: Key },
          { id: 'keys', label: `📋 Key Database (${keysList.length})`, icon: Sliders },
          { id: 'users', label: `👥 User Directory (${allUsers.length})`, icon: Users },
          { id: 'broadcast', label: '📢 Broadcast Announcement', icon: Megaphone },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: KEY GENERATOR (/genkey) */}
      {activeTab === 'generate' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Key Generation Form */}
          <div className="lg:col-span-6 bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Key className="w-5 h-5 text-amber-400" />
                <span>Admin Key Generator</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Generates a secure, cryptographically random key code with duration tracking and single-activation protection.
              </p>
            </div>

            <form onSubmit={handleGenerateKey} className="space-y-5">
              {/* Duration Options Presets */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-2">
                  Select Key Duration:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: '10', label: '10 Days' },
                    { id: '20', label: '20 Days' },
                    { id: '30', label: '30 Days' },
                    { id: 'custom', label: 'Custom' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDurationPreset(preset.id as any)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                        durationPreset === preset.id
                          ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-md shadow-amber-400/20'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Days Input if Custom selected */}
              {durationPreset === 'custom' && (
                <div className="p-4 bg-slate-950 rounded-xl border border-amber-500/30 space-y-2">
                  <label className="text-xs font-bold text-amber-300 block">
                    Enter Number of Days:
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      max={3650}
                      value={customDays}
                      onChange={(e) => setCustomDays(Math.max(1, parseInt(e.target.value, 10) || 1))}
                      className="w-32 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white font-mono focus:border-amber-400 focus:outline-none"
                    />
                    <span className="text-xs text-slate-400">
                      Days of full access ({Math.round(customDays / 30 * 10) / 10} months)
                    </span>
                  </div>
                </div>
              )}

              {/* Note / Tag */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  Optional Note / Recipient Reference:
                </label>
                <input
                  type="text"
                  value={keyNote}
                  onChange={(e) => setKeyNote(e.target.value)}
                  placeholder="e.g. VIP Member @AshKetchum, Monthly Giveaway"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isGeneratingKey}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-black text-xs transition-all shadow-lg shadow-amber-400/20 flex items-center justify-center gap-2"
              >
                {isGeneratingKey ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Generating Secure Key...</span>
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4 text-slate-950" />
                    <span>Generate Activation Key</span>
                  </>
                )}
              </button>
            </form>

            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
              <div className="font-bold text-slate-300 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Telegram Bot Command Equivalent:</span>
              </div>
              <p className="text-[11px] text-slate-400">
                You can also run <code>/genkey</code> in the Telegram bot chat. The bot will present the same duration options: 10 Days, 20 Days, 30 Days, or Custom.
              </p>
            </div>
          </div>

          {/* Generated Key Output Card */}
          <div className="lg:col-span-6 space-y-5">
            {generatedKeyResult ? (
              <div className="bg-slate-900 rounded-2xl border border-emerald-500/50 p-6 space-y-5 shadow-2xl relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-xs font-black uppercase text-emerald-400">
                      Key Generated Successfully
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {generatedKeyResult.durationDays} Days Pass
                  </span>
                </div>

                {/* Key Code Display */}
                <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 text-center space-y-2">
                  <span className="text-[11px] text-slate-500 uppercase tracking-wider block">
                    Unique Activation Code
                  </span>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400 tracking-widest select-all">
                    {generatedKeyResult.keyCode}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Status: <span className="text-emerald-400 font-bold">UNUSED</span> • Created:{' '}
                    {new Date(generatedKeyResult.createdAt).toLocaleString()}
                  </div>
                </div>

                {/* Quick Copy Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => copyToClipboard(generatedKeyResult.keyCode, 'KEY_ONLY')}
                    className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
                  >
                    {copiedText === 'KEY_ONLY' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedText === 'KEY_ONLY' ? 'Key Copied!' : 'Copy Key Code'}</span>
                  </button>

                  <button
                    onClick={() => copyToClipboard(`/activate ${generatedKeyResult.keyCode}`, 'CMD_ONLY')}
                    className="py-2.5 px-3 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    {copiedText === 'CMD_ONLY' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedText === 'CMD_ONLY' ? 'Command Copied!' : 'Copy /activate Cmd'}</span>
                  </button>
                </div>

                {/* Formatted Telegram Message to send to user */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400">
                      Ready-to-Send Telegram Notice:
                    </span>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          `🔑 <b>X-VERSE NITRO Access Key</b>\n\n` +
                            `Here is your ${generatedKeyResult.durationDays}-Day activation pass:\n\n` +
                            `<code>/activate ${generatedKeyResult.keyCode}</code>\n\n` +
                            `Copy and paste the command above into the bot to activate your access. Enjoy!`,
                          'FULL_MSG'
                        )
                      }
                      className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1"
                    >
                      {copiedText === 'FULL_MSG' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedText === 'FULL_MSG' ? 'Copied' : 'Copy Message'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-slate-300 bg-slate-900 p-2.5 rounded-lg border border-slate-800/80 overflow-x-auto whitespace-pre-wrap">
                    {`🔑 X-VERSE NITRO Access Key\nHere is your ${generatedKeyResult.durationDays}-Day activation pass:\n/activate ${generatedKeyResult.keyCode}\n\nActivate in bot to unlock unlimited showcases!`}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl mx-auto text-slate-600">
                  🔑
                </div>
                <div className="max-w-sm mx-auto">
                  <h4 className="text-sm font-bold text-white">No Key Generated Yet</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Select a duration (10, 20, 30 Days or Custom) on the left to instantly issue an activation key.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KEY DATABASE */}
      {activeTab === 'keys' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Activation Keys Audit Log</span>
                <span className="text-xs font-mono text-slate-500">({keysList.length} total)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Every key is single-use and strictly linked to one user account upon activation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={loadAdminData}
                className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                title="Refresh Keys"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
              {(['ALL', 'UNUSED', 'ACTIVE', 'EXPIRED'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setKeyFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    keyFilter === filter
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchKeyQuery}
                onChange={(e) => setSearchKeyQuery(e.target.value)}
                placeholder="Search key code, user ID, note..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>

          {/* Keys Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-bold">Key Code</th>
                  <th className="py-3 px-4 font-bold">Duration</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Created</th>
                  <th className="py-3 px-4 font-bold">Activated By</th>
                  <th className="py-3 px-4 font-bold">Expiry Date</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredKeys.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500 text-xs">
                      No keys found matching the selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredKeys.map((k) => (
                    <tr key={k.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-amber-300 select-all">
                        {k.keyCode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-200">
                        {k.durationDays} Days
                      </td>
                      <td className="py-3 px-4">
                        {k.status === 'UNUSED' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            UNUSED
                          </span>
                        ) : k.status === 'ACTIVE' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            EXPIRED
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">
                        {new Date(k.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {k.activatedByUsername ? (
                          <span className="font-bold text-white">@{k.activatedByUsername}</span>
                        ) : k.activatedByTelegramId ? (
                          <span className="font-mono text-[11px] text-slate-400">ID: {k.activatedByTelegramId}</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">
                        {k.expiresAt ? new Date(k.expiresAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => copyToClipboard(`/activate ${k.keyCode}`, k.keyCode)}
                          title="Copy /activate command"
                          className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 text-[11px] font-mono border border-slate-800 transition-colors"
                        >
                          {copiedText === k.keyCode ? 'Copied' : 'Copy Cmd'}
                        </button>
                        {k.status !== 'EXPIRED' && (
                          <button
                            onClick={() => handleRevokeKey(k.keyCode)}
                            title="Revoke Key"
                            className="px-2 py-1 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-[11px] border border-rose-500/30 transition-colors"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">Registered Telegram Accounts</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Check user subscription status, active key details, and issue keys directly.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchUserQuery}
                onChange={(e) => setSearchUserQuery(e.target.value)}
                placeholder="Search by name, @username, ID..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 font-bold">User</th>
                  <th className="py-3 px-4 font-bold">Telegram ID</th>
                  <th className="py-3 px-4 font-bold">Subscription Status</th>
                  <th className="py-3 px-4 font-bold">Remaining Days</th>
                  <th className="py-3 px-4 font-bold">Active Key</th>
                  <th className="py-3 px-4 font-bold">Showcases</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.map((u) => {
                  const isSub =
                    u.isUnlimitedAdmin ||
                    u.isSubActive ||
                    (u.remainingDays !== undefined && u.remainingDays > 0) ||
                    u.hasActiveKey;
                  return (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{u.displayName}</div>
                        <div className="text-[11px] text-slate-400">@{u.username}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                        {u.telegramId}
                      </td>
                      <td className="py-3 px-4">
                        {u.isUnlimitedAdmin ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            👑 ADMIN
                          </span>
                        ) : isSub ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            🟢 ACTIVE
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            🔒 INACTIVE
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-300">
                        {u.isUnlimitedAdmin ? '∞ Unlimited' : isSub ? `${u.remainingDays ?? 30} Days` : '0 Days'}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-cyan-300">
                        {u.activeKeyCode || (u.isUnlimitedAdmin ? 'ADMIN_PASS' : '—')}
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {u.totalShowcases} generated
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleQuickGenForUser(u)}
                          className="px-3 py-1 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold transition-colors"
                        >
                          + Issue Key
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: BROADCAST CENTER */}
      {activeTab === 'broadcast' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6 max-w-2xl">
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Megaphone className="w-5 h-5 text-amber-400" />
              <span>Broadcast Announcement</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Dispatch high-priority notifications to registered users about the new key activation system.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Target Audience:
              </label>
              <select
                value={broadcastTarget}
                onChange={(e) => setBroadcastTarget(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
              >
                <option value="ALL">All Users ({allUsers.length} users)</option>
                <option value="ACTIVE_KEY">Users with Active Key</option>
                <option value="EXPIRED_KEY">Users without Active Key</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Notification Message:
              </label>
              <textarea
                rows={4}
                value={broadcastText}
                onChange={(e) => setBroadcastText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none leading-relaxed"
              />
            </div>

            <button
              onClick={handleExecuteBroadcast}
              disabled={isBroadcasting || !broadcastText.trim()}
              className="py-3 px-6 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs transition-all shadow-md shadow-amber-400/20 flex items-center gap-2"
            >
              {isBroadcasting ? (
                <>
                  <Clock className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Broadcasting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-slate-950" />
                  <span>Send Broadcast Notification</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

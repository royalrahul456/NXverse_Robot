import React, { useState } from 'react';
import { TelegramUser } from '../types';
import { User, Shield, Key, Sparkles, Copy, Check, Save, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface UserAccountModalProps {
  currentUser: TelegramUser;
  allUsers: TelegramUser[];
  onSelectUser: (user: TelegramUser) => void;
  isOpen: boolean;
  onClose: () => void;
  onRefreshUserData: () => void;
}

export const UserAccountModal: React.FC<UserAccountModalProps> = ({
  currentUser,
  allUsers,
  onSelectUser,
  isOpen,
  onClose,
  onRefreshUserData,
}) => {
  const [watermark, setWatermark] = useState(currentUser.savedWatermark || 'MyShop');
  const [copiedRef, setCopiedRef] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Key Activation State
  const [keyInput, setKeyInput] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [activationMsg, setActivationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const referralLink = `https://t.me/XVerseNitroBot?start=ref_${currentUser.telegramId}`;
  const isSubActive =
    currentUser.isUnlimitedAdmin ||
    currentUser.isSubActive ||
    (currentUser.remainingDays !== undefined && currentUser.remainingDays > 0) ||
    currentUser.hasActiveKey;

  const handleCopyRef = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleSaveWatermark = async () => {
    setIsSaving(true);
    try {
      await fetch('/api/user/watermark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, watermark }),
      });
      alert('Custom watermark saved!');
      onRefreshUserData();
    } catch {
      alert('Failed to update watermark.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleActivateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = keyInput.trim().toUpperCase();
    if (!cleanKey) return;

    setIsActivating(true);
    setActivationMsg(null);

    try {
      const res = await fetch('/api/keys/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          keyCode: cleanKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setActivationMsg({ type: 'error', text: data.error || 'Activation failed.' });
        return;
      }

      setActivationMsg({
        type: 'success',
        text: `Key activated! Access active for ${data.key?.durationDays} days until ${new Date(data.expiryDate).toLocaleDateString()}.`,
      });
      setKeyInput('');
      confetti({ particleCount: 70, spread: 60 });
      onRefreshUserData();
    } catch (err: any) {
      setActivationMsg({ type: 'error', text: err.message || 'Network error.' });
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white text-lg font-bold"
        >
          ✕
        </button>

        {/* Profile Card */}
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-amber-400 p-[2px] shadow-xl shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-2xl font-black text-white">
              {currentUser.isUnlimitedAdmin ? '👑' : currentUser.displayName.charAt(0)}
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-white">{currentUser.displayName}</h2>
              {currentUser.isUnlimitedAdmin ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  ADMIN
                </span>
              ) : isSubActive ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  ACTIVE
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  INACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              @{currentUser.username} • ID: <code>{currentUser.telegramId}</code>
            </p>
          </div>
        </div>

        {/* User Account Dossier */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">Subscription</span>
            <span className="text-xs font-black text-emerald-400">
              {currentUser.isUnlimitedAdmin
                ? '∞ Unlimited'
                : isSubActive
                ? `${currentUser.remainingDays ?? 30}d Left`
                : 'Inactive'}
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">Active Key</span>
            <span className="text-xs font-mono font-bold text-cyan-300 truncate block">
              {currentUser.activeKeyCode || (currentUser.isUnlimitedAdmin ? 'ADMIN_PASS' : 'None')}
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">Total Showcases</span>
            <span className="text-xs font-black text-amber-400">
              {currentUser.totalShowcases} Created
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block">Access Tier</span>
            <span className="text-xs font-black text-indigo-400">
              {currentUser.isUnlimitedAdmin ? 'Administrator' : isSubActive ? 'Subscriber' : 'Standard'}
            </span>
          </div>
        </div>

        {/* Quick Key Activation Box */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-amber-400" />
              <span>Activate Access Key (/activate)</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">100% Free Pass</span>
          </div>

          <form onSubmit={handleActivateKey} className="flex items-center gap-2">
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
              placeholder="ABCD-7X9P-K2LM"
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-mono uppercase"
            />
            <button
              type="submit"
              disabled={isActivating || !keyInput.trim()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 text-xs font-bold transition-all disabled:opacity-50 shrink-0"
            >
              {isActivating ? 'Validating...' : 'Activate'}
            </button>
          </form>

          {activationMsg && (
            <div
              className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                activationMsg.type === 'success'
                  ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-950/40 text-rose-300 border border-rose-500/30'
              }`}
            >
              {activationMsg.type === 'success' ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{activationMsg.text}</span>
            </div>
          )}
        </div>

        {/* Custom Saved Watermark Setting */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
          <label className="text-xs font-bold text-slate-300 block">
            Default Saved Watermark for Collages:
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={watermark}
              onChange={(e) => setWatermark(e.target.value)}
              placeholder="@MyShop or AshKetchum"
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button
              onClick={handleSaveWatermark}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-colors flex items-center gap-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Quick User Switcher for Testing Simulator */}
        <div className="pt-2 border-t border-slate-800">
          <span className="text-[11px] text-slate-400 font-semibold block mb-2">
            Switch Test Profile:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {allUsers.map((u) => {
              const uActive =
                u.isUnlimitedAdmin ||
                u.isSubActive ||
                (u.remainingDays !== undefined && u.remainingDays > 0) ||
                u.hasActiveKey;
              return (
                <button
                  key={u.id}
                  onClick={() => {
                    onSelectUser(u);
                    onClose();
                  }}
                  className={`p-2 rounded-xl text-left border transition-all ${
                    currentUser.id === u.id
                      ? 'bg-cyan-500/20 border-cyan-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-bold truncate">
                    {u.isUnlimitedAdmin ? '👑 Admin' : u.displayName}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {u.isUnlimitedAdmin ? '👑 Admin' : uActive ? `🟢 ${u.remainingDays ?? 30}d` : '🔒 Inactive'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

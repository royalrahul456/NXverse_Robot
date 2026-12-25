import React, { useState } from 'react';
import { TelegramUser } from '../types';
import confetti from 'canvas-confetti';
import {
  Key,
  CheckCircle2,
  AlertCircle,
  Copy,
  Clock,
  Sparkles,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface KeyActivationModalProps {
  currentUser: TelegramUser;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSubmitted: () => void; // alias for onKeyActivated
}

export const PaymentModal: React.FC<KeyActivationModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onPaymentSubmitted,
}) => {
  const [keyCode, setKeyCode] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activationSuccess, setActivationSuccess] = useState<any>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!isOpen) return null;

  const isCurrentActive =
    currentUser.isUnlimitedAdmin ||
    currentUser.isSubActive ||
    (currentUser.remainingDays !== undefined && currentUser.remainingDays > 0) ||
    currentUser.hasActiveKey;

  const handleActivateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = keyCode.trim().toUpperCase();
    if (!cleanKey) {
      setErrorMessage('Please enter an activation key code (e.g. ABCD-7X9P-K2LM).');
      return;
    }

    setIsActivating(true);
    setErrorMessage(null);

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
        setErrorMessage(data.error || 'Failed to activate key.');
        return;
      }

      setActivationSuccess(data);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      onPaymentSubmitted();
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error while activating key.');
    } finally {
      setIsActivating(false);
    }
  };

  const copyTelegramCmd = (key: string) => {
    navigator.clipboard.writeText(`/activate ${key}`);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-3xl border border-slate-800 max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white text-lg font-bold"
        >
          ✕
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-cyan-500 to-indigo-500 p-[2px] shadow-lg">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-xl">
              🔑
            </div>
          </div>
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              Key Activation Portal
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                100% Free
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Activate your subscription pass to unlock all bot features.
            </p>
          </div>
        </div>

        {/* Current Access Status Card */}
        <div className={`p-4 rounded-2xl border ${
          currentUser.isUnlimitedAdmin
            ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
            : isCurrentActive
            ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
            : 'bg-slate-950 border-slate-800 text-slate-300'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Access Status</span>
            {currentUser.isUnlimitedAdmin ? (
              <span className="text-xs font-black px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                👑 ADMIN (UNLIMITED)
              </span>
            ) : isCurrentActive ? (
              <span className="text-xs font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                ACTIVE
              </span>
            ) : (
              <span className="text-xs font-black px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                🔒 INACTIVE
              </span>
            )}
          </div>

          <div className="mt-2.5 text-xs">
            {currentUser.isUnlimitedAdmin ? (
              <p className="text-slate-300">
                You have master admin privileges with permanent unlimited access to all services.
              </p>
            ) : isCurrentActive ? (
              <div className="space-y-1">
                <div className="text-white font-bold text-sm">
                  🟢 {currentUser.remainingDays ?? 30} Days Remaining
                </div>
                {currentUser.keyExpiryDate && (
                  <div className="text-[11px] text-slate-400">
                    Expires on: {new Date(currentUser.keyExpiryDate).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                )}
                {currentUser.activeKeyCode && (
                  <div className="text-[11px] font-mono text-cyan-300">
                    Active Key: {currentUser.activeKeyCode}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400">
                No active key. Please enter an admin-generated activation key below or use <code>/activate &lt;KEY&gt;</code> in Telegram.
              </p>
            )}
          </div>
        </div>

        {/* Success Banner */}
        {activationSuccess && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-500/50 rounded-2xl space-y-2">
            <div className="flex items-center space-x-2 text-emerald-300 text-xs font-black">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>KEY ACTIVATION SUCCESSFUL!</span>
            </div>
            <p className="text-xs text-slate-300">
              Your access has been activated for <b>{activationSuccess.key?.durationDays} Days</b>.
            </p>
            <div className="text-[11px] font-mono text-emerald-400 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              Expiry Date: {activationSuccess.expiryDate ? new Date(activationSuccess.expiryDate).toLocaleString() : 'Active'}
            </div>
          </div>
        )}

        {/* Key Input Form */}
        <form onSubmit={handleActivateKey} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">
              Enter Activation Key:
            </label>
            <div className="relative">
              <input
                type="text"
                value={keyCode}
                onChange={(e) => {
                  setKeyCode(e.target.value.toUpperCase());
                  setErrorMessage(null);
                }}
                placeholder="ABCD-7X9P-K2LM"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono tracking-widest uppercase"
              />
              <Key className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
            </div>
            <span className="text-[10px] text-slate-500 mt-1 block">
              Format: 4 groups of alphanumeric characters (e.g. <code>ABCD-7X9P-K2LM</code>).
            </span>
          </div>

          {errorMessage && (
            <div className="p-3 bg-rose-950/30 border border-rose-500/30 rounded-xl flex items-center space-x-2 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isActivating || !keyCode.trim()}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-xs transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isActivating ? (
                <>
                  <Clock className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Validating Key...</span>
                </>
              ) : (
                <>
                  <Key className="w-4 h-4 text-slate-950" />
                  <span>Activate Key Now</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => copyTelegramCmd(keyCode || 'ABCD-7X9P-K2LM')}
              className="px-3 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700"
              title="Copy Telegram Command"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedCmd ? 'Copied!' : 'Copy Cmd'}</span>
            </button>
          </div>
        </form>

        {/* Telegram Command Guide */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-2 text-xs">
          <div className="font-bold text-slate-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Telegram Bot Activation</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            You can also activate your key directly in the Telegram Bot at any time:
          </p>
          <div className="bg-slate-900 px-3 py-2 rounded-lg font-mono text-[11px] text-cyan-300 border border-slate-800 flex items-center justify-between">
            <code>/activate {keyCode.trim() || 'ABCD-7X9P-K2LM'}</code>
            <button
              type="button"
              onClick={() => copyTelegramCmd(keyCode.trim() || 'ABCD-7X9P-K2LM')}
              className="text-[10px] text-slate-400 hover:text-white"
            >
              Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

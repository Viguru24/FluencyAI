import React, { useEffect, useState } from 'react';
import {
  X,
  Crown,
  Check,
  ShieldCheck,
  RotateCcw,
  ExternalLink,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  STORE_SKUS,
  getStoreProducts,
  purchaseStoreSubscription,
  restoreStorePurchases,
  fetchQuotaStatus,
  getManageSubscriptionsUrl,
  type StoreProductDetail,
  type StoreSku,
  type QuotaStatus,
} from '../services/storeBillingService';
import { authService } from '../services/authService';
import { playChime } from '../services/speech';
import { toast } from '../services/toast';
import { EnglishTutorEmblem } from './EnglishTutorLogo';

interface StoreUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (tier: 'pro') => void;
}

const COMPARISON_ROWS: Array<{ feature: string; free: string; pro: string }> = [
  { feature: 'Offline guest roleplays & phrasebook', free: 'Included', pro: 'Included' },
  { feature: 'Daily live AI speaking turns', free: '30 / day', pro: 'Unlimited*' },
  { feature: 'AI coaching models', free: 'Gemini Flash-Lite', pro: 'Gemini 3 Flash Preview + Flash-Lite' },
  { feature: 'Max reply depth', free: '512 tokens', pro: '1,024 tokens' },
  { feature: 'Cross-device account sync', free: 'Included', pro: 'Included' },
];

export const StoreUpgradeModal: React.FC<StoreUpgradeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [products, setProducts] = useState<StoreProductDetail[]>([]);
  const [inStoreApp, setInStoreApp] = useState(false);
  const [selectedSku, setSelectedSku] = useState<StoreSku>(STORE_SKUS.ANNUAL);
  const [quota, setQuota] = useState<QuotaStatus | null>(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'error' | 'info' | 'success'; text: string } | null>(null);

  const isSignedIn = authService.isAuthenticated();

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setIsLoadingProducts(true);
    setStatusMessage(null);

    Promise.all([getStoreProducts(), fetchQuotaStatus()])
      .then(([catalog, q]) => {
        if (!active) return;
        setProducts(catalog.products);
        setInStoreApp(catalog.inStoreApp);
        setQuota(q);
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isAlreadyPro = quota?.tier === 'pro';

  const handleSubscribe = async () => {
    playChime('tap');
    setStatusMessage(null);
    setIsSubmitting(true);
    try {
      const res = await purchaseStoreSubscription(selectedSku);
      if (res.verified) {
        playChime('success');
        setStatusMessage({ kind: 'success', text: res.message });
        toast.success('Welcome to FluencyAI Pro!', 'Subscription Active');
        const updated = await fetchQuotaStatus();
        setQuota(updated);
        onSuccess?.('pro');
        onClose();
      } else {
        setStatusMessage({ kind: res.configured === false ? 'info' : 'error', text: res.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestore = async () => {
    playChime('tap');
    setStatusMessage(null);
    setIsRestoring(true);
    try {
      const res = await restoreStorePurchases();
      if (res.verified) {
        playChime('success');
        setStatusMessage({ kind: 'success', text: res.message });
        toast.success(res.message, 'Purchases Restored');
        const updated = await fetchQuotaStatus();
        setQuota(updated);
        onSuccess?.('pro');
      } else {
        setStatusMessage({ kind: 'info', text: res.message });
      }
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/75 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[90dvh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-brand-600 via-indigo-600 to-sky-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
              <EnglishTutorEmblem className="w-8 h-8" />
            </div>
            <div>
              <h2 className="font-extrabold text-base flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-amber-300" />
                <span>FluencyAI Pro</span>
              </h2>
              <p className="text-xs text-white/85">Billed securely through the Microsoft Store</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
            aria-label="Close upgrade dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {isAlreadyPro && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>FluencyAI Pro is active on your account ({quota?.used.requests ?? 0} / {quota?.limits.requestsPerDay ?? 1000} fair-use turns today).</span>
              </div>
              <a
                href={getManageSubscriptionsUrl(inStoreApp)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-700 dark:text-emerald-300 underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Manage</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Free vs Pro Comparison */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="grid grid-cols-3 bg-slate-50 dark:bg-slate-800/80 px-4 py-2 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>Feature</span>
              <span className="text-center">Free</span>
              <span className="text-center text-brand-600 dark:text-brand-400">Pro</span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.feature} className="grid grid-cols-3 items-center px-4 py-2.5 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200 pr-2">{row.feature}</span>
                  <span className="text-center text-slate-500 dark:text-slate-400">{row.free}</span>
                  <span className="text-center font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{row.pro}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Plan Selection Cards */}
          {isLoadingProducts ? (
            <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading Microsoft Store plans…</span>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {products.map((prod) => {
                const selected = selectedSku === prod.itemId;
                return (
                  <button
                    key={prod.itemId}
                    type="button"
                    onClick={() => {
                      playChime('tap');
                      setSelectedSku(prod.itemId);
                    }}
                    className={`text-left p-4 rounded-2xl border-2 transition relative ${
                      selected
                        ? 'border-brand-600 bg-brand-50/60 dark:bg-brand-950/30 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-brand-300'
                    }`}
                  >
                    {prod.savingsBadge && (
                      <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase">
                        {prod.savingsBadge}
                      </span>
                    )}
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">{prod.title}</div>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-2xl font-black text-slate-900 dark:text-white">{prod.formattedPrice}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{prod.cycleLabel}</span>
                    </div>
                    {!prod.isLiveStorePrice && (
                      <p className="mt-1 text-[10px] text-slate-400">Preview price — final localized price shown in Microsoft Store checkout.</p>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Contextual Notice */}
          {!isSignedIn && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Sign in via <strong>Profile</strong> first so your Microsoft Store subscription links to your FluencyAI account across devices.</span>
            </div>
          )}

          {!inStoreApp && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
              In-app purchases are handled exclusively inside the <strong>FluencyAI Windows app installed from the Microsoft Store</strong>. No credit card details are collected here.
            </div>
          )}

          {statusMessage && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                statusMessage.kind === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
                  : statusMessage.kind === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
                  : 'bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={isSubmitting || isLoadingProducts || !isSignedIn || isAlreadyPro}
              className="w-full py-3 px-4 rounded-2xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-extrabold text-sm shadow-soft flex items-center justify-center gap-2 transition active:scale-95"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>{isAlreadyPro ? 'Pro Active' : 'Continue with Microsoft Store'}</span>
            </button>

            <div className="flex items-center justify-center gap-4 text-xs font-bold">
              <button
                type="button"
                onClick={handleRestore}
                disabled={isRestoring || !isSignedIn}
                className="text-slate-600 dark:text-slate-300 hover:text-brand-600 inline-flex items-center gap-1 disabled:opacity-40"
              >
                {isRestoring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                <span>Restore Purchases</span>
              </button>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <a
                href={getManageSubscriptionsUrl(inStoreApp)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 dark:text-slate-300 hover:text-brand-600 inline-flex items-center gap-1"
              >
                <span>Manage Subscription</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <a
                href="./privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 dark:text-slate-300 hover:text-brand-600 underline"
              >
                Privacy Policy
              </a>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <a
                href="https://cosmowhisper.com/support"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 dark:text-slate-300 hover:text-brand-600 underline"
              >
                Support
              </a>
            </div>
          </div>

          {/* Store Policy 10.8 Auto-Renewal Disclosure */}
          <p className="text-[11px] leading-relaxed text-slate-400 dark:text-slate-500 text-center">
            Payment is charged to your Microsoft account via the Microsoft Store upon confirmation. Subscriptions renew automatically unless canceled at least 24 hours before the end of the current period in Microsoft account settings. *Fair-use cap: 1,000 AI turns / 1M tokens per day to prevent abuse.
          </p>
        </div>
      </div>
    </div>
  );
};

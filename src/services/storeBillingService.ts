/**
 * Microsoft Store Digital Goods API Billing Service (PWA / MSIX)
 *
 * Uses the standard W3C Digital Goods API (`window.getDigitalGoodsService`)
 * and Payment Request API with payment method `https://store.microsoft.com/billing`.
 *
 * ZERO credit-card inputs or Stripe forms are used in Microsoft Store builds.
 *
 * Rollout gating:
 * - Submission 1 (Free): `VITE_ENABLE_STORE_BILLING` is unset / `false` -> Store paywall hidden.
 * - Submission 2 (Pro):  Set `VITE_ENABLE_STORE_BILLING=true` after creating the add-ons in
 *   Microsoft Partner Center and configuring Entra ID + Store Collections API creds on the server.
 */

import { getAuthBearerToken } from './ai/aiClient';
import { getAuthProviderUrl } from './authService';
import { getCandidateGatewayUrls } from './llmConfig';

export const MICROSOFT_STORE_PAYMENT_METHOD = 'https://store.microsoft.com/billing';

export const ENABLE_STORE_BILLING: boolean =
  (import.meta as any).env?.VITE_ENABLE_STORE_BILLING === 'true';

export const STORE_SKUS = {
  MONTHLY: 'fluencyai_pro_monthly',
  ANNUAL: 'fluencyai_pro_annual',
} as const;

export type StoreSku = (typeof STORE_SKUS)[keyof typeof STORE_SKUS];

export type FluencyTier = 'free' | 'pro';

export interface StoreProductDetail {
  itemId: StoreSku;
  title: string;
  description: string;
  cycleLabel: string;
  savingsBadge?: string;
  priceCurrency: string;
  priceValue: string;
  formattedPrice: string;
  isLiveStorePrice: boolean;
}

export interface QuotaStatus {
  tier: FluencyTier;
  sku: string | null;
  expiresAt: string | null;
  day: string;
  used: { requests: number; tokens: number };
  limits: {
    requestsPerDay: number;
    tokensPerDay: number;
    requestsPerMin: number;
    maxTokensPerReply: number;
    allowedModels: string[];
  };
  remaining: { requests: number; tokens: number };
}

export interface EntitlementSyncResult {
  ok: boolean;
  verified: boolean;
  configured?: boolean;
  tier: FluencyTier;
  sku?: string | null;
  expiresAt?: string | null;
  message: string;
  status?: number;
}

interface DigitalGoodsItemDetails {
  itemId: string;
  title?: string;
  description?: string;
  price?: { currency?: string; value?: string };
}

interface DigitalGoodsPurchase {
  itemId: string;
  purchaseToken: string;
}

interface DigitalGoodsService {
  getDetails: (itemIds: string[]) => Promise<DigitalGoodsItemDetails[]>;
  listPurchases: () => Promise<DigitalGoodsPurchase[]>;
  consume?: (purchaseToken: string) => Promise<void>;
}

// Fallback display catalog when outside the Microsoft Store MSIX container
// (live localized prices from Partner Center always override these inside MSIX)
export const STORE_PLAN_CATALOG: Record<StoreSku, StoreProductDetail> = {
  [STORE_SKUS.MONTHLY]: {
    itemId: STORE_SKUS.MONTHLY,
    title: 'FluencyAI Pro — Monthly',
    description: 'Unlimited* daily AI speaking turns, Gemini 3 Flash Preview + Flash-Lite models, extended 1,024-token coaching replies.',
    cycleLabel: 'per month',
    priceCurrency: 'GBP',
    priceValue: '6.99',
    formattedPrice: '£6.99',
    isLiveStorePrice: false,
  },
  [STORE_SKUS.ANNUAL]: {
    itemId: STORE_SKUS.ANNUAL,
    title: 'FluencyAI Pro — Annual',
    description: 'Best value: unlimited* daily AI speaking turns, Gemini 3 Flash Preview + Flash-Lite models, extended 1,024-token coaching replies.',
    cycleLabel: 'per year',
    savingsBadge: 'Save ~40%',
    priceCurrency: 'GBP',
    priceValue: '49.99',
    formattedPrice: '£49.99',
    isLiveStorePrice: false,
  },
};

function formatPrice(currency: string, value: string): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return `${currency} ${value}`;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

/**
 * Connects to the Microsoft Store Digital Goods service when running inside
 * the PWABuilder MSIX package on Windows. Returns null in regular browsers.
 */
export async function getMicrosoftDigitalGoodsService(): Promise<DigitalGoodsService | null> {
  if (typeof window === 'undefined') return null;
  const getter = (window as any).getDigitalGoodsService;
  if (typeof getter !== 'function') return null;
  try {
    const service = await getter(MICROSOFT_STORE_PAYMENT_METHOD);
    return service || null;
  } catch {
    return null;
  }
}

export async function isStoreBillingAvailable(): Promise<boolean> {
  const service = await getMicrosoftDigitalGoodsService();
  return Boolean(service);
}

/**
 * Returns subscription management deep link for Microsoft Store or web account portal.
 */
export function getManageSubscriptionsUrl(inStoreApp: boolean): string {
  return inStoreApp
    ? 'ms-windows-store://account/subscriptions'
    : 'https://account.microsoft.com/services';
}

/**
 * Fetches localized pricing and titles from Microsoft Partner Center when running in MSIX;
 * falls back cleanly to STORE_PLAN_CATALOG preview values in regular browsers.
 */
export async function getStoreProducts(): Promise<{
  products: StoreProductDetail[];
  inStoreApp: boolean;
}> {
  const service = await getMicrosoftDigitalGoodsService();
  if (!service) {
    return {
      products: [STORE_PLAN_CATALOG[STORE_SKUS.ANNUAL], STORE_PLAN_CATALOG[STORE_SKUS.MONTHLY]],
      inStoreApp: false,
    };
  }

  try {
    const details = await service.getDetails([STORE_SKUS.ANNUAL, STORE_SKUS.MONTHLY]);
    const byId = new Map<string, DigitalGoodsItemDetails>();
    for (const d of details) {
      if (d?.itemId) byId.set(d.itemId, d);
    }

    const products = ([STORE_SKUS.ANNUAL, STORE_SKUS.MONTHLY] as StoreSku[]).map((sku) => {
      const base = STORE_PLAN_CATALOG[sku];
      const live = byId.get(sku);
      if (!live) return base;
      const currency = live.price?.currency || base.priceCurrency;
      const value = live.price?.value || base.priceValue;
      return {
        ...base,
        title: live.title || base.title,
        description: live.description || base.description,
        priceCurrency: currency,
        priceValue: value,
        formattedPrice: formatPrice(currency, value),
        isLiveStorePrice: Boolean(live.price?.value),
      };
    });

    return { products, inStoreApp: true };
  } catch {
    return {
      products: [STORE_PLAN_CATALOG[STORE_SKUS.ANNUAL], STORE_PLAN_CATALOG[STORE_SKUS.MONTHLY]],
      inStoreApp: true,
    };
  }
}

/**
 * Verifies or restores a Microsoft Store entitlement with the FluencyAI backend.
 * Server fails closed (503) if Partner Center Collections API credentials are not yet configured.
 */
export async function syncEntitlementWithServer(params: {
  sku?: StoreSku;
  purchaseToken?: string;
  action: 'verify' | 'restore';
}): Promise<EntitlementSyncResult> {
  const token = getAuthBearerToken();
  if (!token) {
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: 'Please sign in first so your FluencyAI Pro subscription can be linked to your account.',
    };
  }

  try {
    const res = await fetch(`${getAuthProviderUrl()}/api/auth/fluency/entitlement/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        sku: params.sku,
        purchaseToken: params.purchaseToken,
        source: 'microsoft-store',
        action: params.action,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.verified) {
      window.dispatchEvent(new CustomEvent('fluency_entitlement_updated', { detail: data }));
      return {
        ok: true,
        verified: true,
        tier: data.tier === 'pro' ? 'pro' : 'free',
        sku: data.sku || params.sku || null,
        expiresAt: data.expiresAt || null,
        message: 'FluencyAI Pro is active on your account!',
        status: res.status,
      };
    }

    return {
      ok: false,
      verified: false,
      configured: data?.configured,
      tier: data?.tier === 'pro' ? 'pro' : 'free',
      message:
        data?.error ||
        data?.message ||
        'Could not verify subscription with the server yet. Please try again later.',
      status: res.status,
    };
  } catch (err: any) {
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: err?.message || 'Network error while verifying subscription.',
    };
  }
}

/**
 * Initiates a Microsoft Store subscription purchase via PaymentRequest API
 * and verifies the resulting purchaseToken server-side (never trusting client state alone).
 */
export async function purchaseStoreSubscription(sku: StoreSku): Promise<EntitlementSyncResult> {
  const token = getAuthBearerToken();
  if (!token) {
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: 'Please sign in first before subscribing so your Pro plan stays linked across devices.',
    };
  }

  const service = await getMicrosoftDigitalGoodsService();
  if (!service || typeof PaymentRequest === 'undefined') {
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: 'Microsoft Store billing is only available inside the FluencyAI Windows app installed from the Microsoft Store.',
    };
  }

  const { products } = await getStoreProducts();
  const product = products.find((p) => p.itemId === sku) || STORE_PLAN_CATALOG[sku];

  const paymentMethods: PaymentMethodData[] = [
    {
      supportedMethods: MICROSOFT_STORE_PAYMENT_METHOD,
      data: { sku },
    },
  ];
  const paymentDetails: PaymentDetailsInit = {
    total: {
      label: product.title,
      amount: {
        currency: product.priceCurrency,
        value: product.priceValue,
      },
    },
  };

  let paymentResponse: PaymentResponse | null = null;
  try {
    const request = new PaymentRequest(paymentMethods, paymentDetails);
    paymentResponse = await request.show();
    const purchaseToken = String((paymentResponse.details as any)?.purchaseToken || sku);

    const syncRes = await syncEntitlementWithServer({
      sku,
      purchaseToken,
      action: 'verify',
    });

    await paymentResponse.complete(syncRes.verified ? 'success' : 'fail');
    return syncRes;
  } catch (err: any) {
    if (paymentResponse) {
      await paymentResponse.complete('fail').catch(() => {});
    }
    if (err?.name === 'AbortError') {
      return {
        ok: false,
        verified: false,
        tier: 'free',
        message: 'Purchase canceled.',
      };
    }
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: err?.message || 'Microsoft Store checkout could not be completed.',
    };
  }
}

/**
 * Restores active Microsoft Store subscription add-on purchases via Digital Goods API `listPurchases()`.
 * Note: On Microsoft Store, purchaseToken maps to Product ID / Store ID key rather than a unique Play token.
 */
export async function restoreStorePurchases(): Promise<EntitlementSyncResult> {
  const token = getAuthBearerToken();
  if (!token) {
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: 'Please sign in first to restore your FluencyAI Pro subscription.',
    };
  }

  const service = await getMicrosoftDigitalGoodsService();
  if (!service) {
    // Still refresh authoritative server quota in case Pro was activated on another Windows device
    const quota = await fetchQuotaStatus();
    if (quota?.tier === 'pro') {
      return {
        ok: true,
        verified: true,
        tier: 'pro',
        sku: quota.sku,
        expiresAt: quota.expiresAt,
        message: 'FluencyAI Pro is already active on your account.',
      };
    }
    return {
      ok: false,
      verified: false,
      tier: quota?.tier || 'free',
      message: 'Open FluencyAI from the Microsoft Store on Windows to restore Store add-on purchases.',
    };
  }

  try {
    const purchases = await service.listPurchases();
    const proPurchase = purchases.find(
      (p) => p.itemId === STORE_SKUS.ANNUAL || p.itemId === STORE_SKUS.MONTHLY
    );

    if (!proPurchase) {
      return {
        ok: false,
        verified: false,
        tier: 'free',
        message: 'No active FluencyAI Pro subscription was found for this Microsoft account.',
      };
    }

    return await syncEntitlementWithServer({
      sku: proPurchase.itemId as StoreSku,
      purchaseToken: proPurchase.purchaseToken,
      action: 'restore',
    });
  } catch (err: any) {
    return {
      ok: false,
      verified: false,
      tier: 'free',
      message: err?.message || 'Unable to check Microsoft Store purchases right now.',
    };
  }
}

/**
 * Fetches authoritative tier and daily usage/limits from the FluencyAI gateway (`/tutor/v1/quota`).
 */
export async function fetchQuotaStatus(): Promise<QuotaStatus | null> {
  const token = getAuthBearerToken();
  if (!token) return null;

  const candidates = getCandidateGatewayUrls();
  for (const base of candidates) {
    try {
      const res = await fetch(`${base}/quota`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        return (await res.json()) as QuotaStatus;
      }
      if (res.status === 401 || res.status === 403) {
        return null;
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

import type {
  CryptoSymbol,
  PersistedDashboardPreferences,
  ThemeMode,
} from "~/types/crypto";
import { DEFAULT_CRYPTO_ORDER } from "~/lib/crypto-assets";

export const STORAGE_KEYS = {
  order: "crypto-dashboard:order",
  theme: "crypto-dashboard:theme",
} as const;

function canUseLocalStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isCryptoSymbol(value: unknown): value is CryptoSymbol {
  return (
    typeof value === "string" &&
    DEFAULT_CRYPTO_ORDER.includes(value as CryptoSymbol)
  );
}

function normalizeStoredCryptoOrder(value: unknown): CryptoSymbol[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const storedSymbols = value.filter(isCryptoSymbol);
  const uniqueSymbols = Array.from(new Set(storedSymbols));

  if (uniqueSymbols.length === 0) {
    return null;
  }

  return [
    ...uniqueSymbols,
    ...DEFAULT_CRYPTO_ORDER.filter((symbol) => !uniqueSymbols.includes(symbol)),
  ];
}

export function readStoredCryptoOrder(): CryptoSymbol[] | null {
  if (!canUseLocalStorage()) {
    return null;
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEYS.order);

  if (!storedValue) {
    return null;
  }

  try {
    return normalizeStoredCryptoOrder(JSON.parse(storedValue));
  } catch {
    return null;
  }
}

export function writeStoredCryptoOrder(orderedSymbols: CryptoSymbol[]) {
  if (!canUseLocalStorage()) {
    return;
  }

  const normalizedOrder = normalizeStoredCryptoOrder(orderedSymbols);

  if (!normalizedOrder) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.order, JSON.stringify(normalizedOrder));
}

export function readStoredTheme(): ThemeMode | null {
  if (!canUseLocalStorage()) {
    return null;
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEYS.theme);

  return storedValue === "light" || storedValue === "dark" ? storedValue : null;
}

export function writeStoredTheme(theme: ThemeMode) {
  if (!canUseLocalStorage()) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEYS.theme, theme);
}

export function readStoredDashboardPreferences(): Partial<PersistedDashboardPreferences> {
  return {
    orderedSymbols: readStoredCryptoOrder() ?? undefined,
    theme: readStoredTheme() ?? undefined,
  };
}

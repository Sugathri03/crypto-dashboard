export type CryptoSymbol =
  | "BTC"
  | "ETH"
  | "SOL"
  | "XRP"
  | "DOGE"
  | "ADA"
  | "AVAX"
  | "DOT"
  | "LINK"
  | "LTC";

export type ThemeMode = "light" | "dark";

export interface CryptoAsset {
  symbol: CryptoSymbol;
  name: string;
  coinbaseCurrency: CryptoSymbol;
}

export interface CryptoExchangeRates {
  symbol: CryptoSymbol;
  usd: string;
  btc: string;
}

export interface CryptoRateData {
  name: string;
  symbol: CryptoSymbol;
  usdRate: string;
  btcRate: string;
}

export interface CryptoRateFailure {
  symbol: CryptoSymbol;
  name: string;
  message: string;
}

export interface CryptoDashboardLoaderData {
  assets: CryptoRateData[];
  failures: CryptoRateFailure[];
  fetchedAt: string;
}

export interface CryptoCardData extends CryptoAsset {
  rates: CryptoExchangeRates | null;
}

export interface CryptoRatesState {
  rates: Partial<Record<CryptoSymbol, CryptoExchangeRates>>;
  loading: boolean;
  error: string | null;
}

export interface PersistedDashboardPreferences {
  orderedSymbols: CryptoSymbol[];
  theme: ThemeMode;
}

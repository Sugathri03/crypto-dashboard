import type {
  CryptoAsset,
  CryptoExchangeRates,
  CryptoRateData,
  CryptoRateFailure,
  CryptoSymbol,
} from "~/types/crypto";

export const COINBASE_EXCHANGE_RATES_BASE_URL =
  "https://api.coinbase.com/v2/exchange-rates";

export interface CoinbaseExchangeRatesResponse {
  data: {
    currency: string;
    rates: Record<string, string>;
  };
}

export class CoinbaseApiError extends Error {
  constructor(
    message: string,
    public readonly symbol: CryptoSymbol,
  ) {
    super(message);
    this.name = "CoinbaseApiError";
  }
}

function getExchangeRatesUrl(symbol: CryptoSymbol) {
  const url = new URL(COINBASE_EXCHANGE_RATES_BASE_URL);
  url.searchParams.set("currency", symbol);
  return url.toString();
}

function isCoinbaseExchangeRatesResponse(
  value: unknown,
): value is CoinbaseExchangeRatesResponse {
  if (!value || typeof value !== "object" || !("data" in value)) {
    return false;
  }

  const data = (value as { data: unknown }).data;

  if (!data || typeof data !== "object") {
    return false;
  }

  const { currency, rates } = data as {
    currency?: unknown;
    rates?: unknown;
  };

  return (
    typeof currency === "string" &&
    !!rates &&
    typeof rates === "object" &&
    !Array.isArray(rates)
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown Coinbase API error";
}

export async function fetchCryptoExchangeRates(
  symbol: CryptoSymbol,
): Promise<CryptoExchangeRates> {
  const response = await fetch(getExchangeRatesUrl(symbol), {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new CoinbaseApiError(
      `Coinbase returned ${response.status} for ${symbol}.`,
      symbol,
    );
  }

  const responseBody: unknown = await response.json();

  if (!isCoinbaseExchangeRatesResponse(responseBody)) {
    throw new CoinbaseApiError(
      `Coinbase returned an invalid exchange-rate payload for ${symbol}.`,
      symbol,
    );
  }

  const usdRate = responseBody.data.rates.USD;
  const btcRate = symbol === "BTC" ? "1" : responseBody.data.rates.BTC;

  if (!usdRate || !btcRate) {
    throw new CoinbaseApiError(
      `Coinbase response for ${symbol} did not include USD and BTC rates.`,
      symbol,
    );
  }

  return {
    symbol,
    usd: usdRate,
    btc: btcRate,
  };
}

export async function fetchCryptoRateData(asset: CryptoAsset): Promise<CryptoRateData> {
  const rates = await fetchCryptoExchangeRates(asset.coinbaseCurrency);

  return {
    name: asset.name,
    symbol: asset.symbol,
    usdRate: rates.usd,
    btcRate: rates.btc,
  };
}

export async function fetchCryptoRateDataWithFailure(
  asset: CryptoAsset,
): Promise<
  | { ok: true; data: CryptoRateData }
  | { ok: false; failure: CryptoRateFailure }
> {
  try {
    return {
      ok: true,
      data: await fetchCryptoRateData(asset),
    };
  } catch (error) {
    return {
      ok: false,
      failure: {
        symbol: asset.symbol,
        name: asset.name,
        message: getErrorMessage(error),
      },
    };
  }
}

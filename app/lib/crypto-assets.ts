import type { CryptoAsset, CryptoSymbol } from "~/types/crypto";

export const CRYPTO_ASSETS: CryptoAsset[] = [
  { symbol: "BTC", name: "Bitcoin", coinbaseCurrency: "BTC" },
  { symbol: "ETH", name: "Ethereum", coinbaseCurrency: "ETH" },
  { symbol: "SOL", name: "Solana", coinbaseCurrency: "SOL" },
  { symbol: "XRP", name: "XRP", coinbaseCurrency: "XRP" },
  { symbol: "DOGE", name: "Dogecoin", coinbaseCurrency: "DOGE" },
  { symbol: "ADA", name: "Cardano", coinbaseCurrency: "ADA" },
  { symbol: "AVAX", name: "Avalanche", coinbaseCurrency: "AVAX" },
  { symbol: "DOT", name: "Polkadot", coinbaseCurrency: "DOT" },
  { symbol: "LINK", name: "Chainlink", coinbaseCurrency: "LINK" },
  { symbol: "LTC", name: "Litecoin", coinbaseCurrency: "LTC" },
];

export const DEFAULT_CRYPTO_ORDER: CryptoSymbol[] = CRYPTO_ASSETS.map(
  (asset) => asset.symbol,
);

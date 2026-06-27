# Crypto Dashboard

A React Router assessment project that displays live Coinbase exchange rates for 10 cryptocurrencies. The dashboard supports filtering, drag-and-drop reordering, LocalStorage persistence, light/dark theme selection, loading states, and error handling.

## Project Overview

The app shows USD and BTC exchange rates for:

- BTC
- ETH
- SOL
- XRP
- DOGE
- ADA
- AVAX
- DOT
- LINK
- LTC

Each card displays the coin name, symbol, USD rate, and BTC rate. Users can search by name or symbol, reorder cards with drag and drop, refresh rates from Coinbase, and choose a light or dark theme.

## Setup Instructions

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Run TypeScript checks:

```bash
npm run typecheck
```

Create a production build:

```bash
npm run build
```

Start the production server after building:

```bash
npm run start
```

## Architecture Decisions

This project uses React Router v8 with TypeScript and Tailwind CSS.

Key structure:

```text
app/
  components/
    CryptoCard.tsx
    CryptoDashboard.tsx
    SearchFilter.tsx
    ThemeToggle.tsx
  lib/
    coinbase.ts
    crypto-assets.ts
    storage.ts
  types/
    crypto.ts
  routes/
    home.tsx
```

Important choices:

- React Router loader data is used for the initial Coinbase fetch.
- API logic is isolated in `app/lib/coinbase.ts`.
- The fixed cryptocurrency list lives in `app/lib/crypto-assets.ts`.
- Shared TypeScript contracts live in `app/types/crypto.ts`.
- UI is split into focused components instead of keeping dashboard logic in the route.
- LocalStorage access is isolated behind helpers and only used on the client.
- Tailwind utility classes are used for responsive layout and theme styling.

## Coinbase API Usage

Rates are fetched from Coinbase's public exchange-rate endpoint:

```text
https://api.coinbase.com/v2/exchange-rates?currency=SYMBOL
```

For each supported cryptocurrency, the route loader requests the Coinbase exchange-rate payload and extracts:

- `rates.USD`
- `rates.BTC`

BTC is handled as a special case for the BTC rate and displayed as `1`.

The loader returns dashboard-ready data:

```ts
{
  name: string;
  symbol: CryptoSymbol;
  usdRate: string;
  btcRate: string;
}
```

If some Coinbase requests fail, the dashboard can still render successfully with the available rates and show a partial failure message. If every request fails, the route error boundary displays an error state.

Users can refresh rates with the `Refresh` button, which uses React Router's revalidation flow to rerun the existing loader.

## Drag-and-Drop Implementation

Drag and drop is implemented with `@hello-pangea/dnd`.

The dashboard wraps the card grid in:

- `DragDropContext`
- `Droppable`
- `Draggable`

The coin symbol badge acts as the drag handle. Reordering updates the in-memory card order immediately and then saves the new order to LocalStorage.

Filtering and drag-and-drop work together: when a user reorders a filtered subset, the visible cards are reordered while hidden cards keep their relative positions in the full list.

## LocalStorage Persistence

LocalStorage is used for:

- Card order
- Theme preference

Storage keys:

```text
crypto-dashboard:order
crypto-dashboard:theme
```

The stored card order is validated against the fixed list of supported cryptocurrency symbols before use. Missing symbols are appended back in the default order, which keeps the dashboard stable if the supported asset list changes later.

Theme behavior:

- First visit follows the user's system theme.
- Manual theme selection is saved to LocalStorage.
- Future visits restore the saved theme.

## Future Improvements

- Add automated tests for loader behavior, filtering, and reorder persistence.
- Add rate-change indicators when historical data is available.
- Add request caching or stale-while-revalidate behavior.
- Add more detailed per-card error states for partial Coinbase failures.
- Add accessibility refinements for keyboard drag-and-drop workflows.
- Add configurable cryptocurrency selection.
- Add charts or sparklines for recent price movement.
- Add API rate-limit handling and retry backoff.

import { useEffect, useMemo, useState } from "react";
import { useRevalidator } from "react-router";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { CryptoCard } from "~/components/CryptoCard";
import { SearchFilter } from "~/components/SearchFilter";
import {
  readStoredCryptoOrder,
  readStoredTheme,
  writeStoredCryptoOrder,
  writeStoredTheme,
} from "~/lib/storage";
import type {
  CryptoDashboardLoaderData,
  CryptoSymbol,
  ThemeMode,
} from "~/types/crypto";

interface CryptoDashboardProps {
  data: CryptoDashboardLoaderData;
}

function formatFetchedAt(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "just now";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getSystemTheme(): ThemeMode {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

function reorderVisibleSymbols(
  orderedSymbols: CryptoSymbol[],
  visibleSymbols: CryptoSymbol[],
  sourceIndex: number,
  destinationIndex: number,
) {
  const reorderedVisibleSymbols = [...visibleSymbols];
  const [movedSymbol] = reorderedVisibleSymbols.splice(sourceIndex, 1);

  if (!movedSymbol) {
    return orderedSymbols;
  }

  reorderedVisibleSymbols.splice(destinationIndex, 0, movedSymbol);

  let nextVisibleIndex = 0;

  return orderedSymbols.map((symbol) => {
    if (!visibleSymbols.includes(symbol)) {
      return symbol;
    }

    const nextSymbol = reorderedVisibleSymbols[nextVisibleIndex];
    nextVisibleIndex += 1;

    return nextSymbol ?? symbol;
  });
}

export function CryptoDashboard({ data }: CryptoDashboardProps) {
  const revalidator = useRevalidator();
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [orderedSymbols, setOrderedSymbols] = useState<CryptoSymbol[]>(
    data.assets.map((asset) => asset.symbol),
  );
  const normalizedQuery = query.trim().toLowerCase();
  const isRefreshing = revalidator.state !== "idle";

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    writeStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    const storedOrder = readStoredCryptoOrder();

    if (!storedOrder) {
      return;
    }

    const availableSymbols = new Set(data.assets.map((asset) => asset.symbol));
    const availableStoredOrder = storedOrder.filter((symbol) =>
      availableSymbols.has(symbol),
    );
    const missingSymbols = data.assets
      .map((asset) => asset.symbol)
      .filter((symbol) => !availableStoredOrder.includes(symbol));

    setOrderedSymbols([...availableStoredOrder, ...missingSymbols]);
  }, [data.assets]);

  const orderedAssets = useMemo(() => {
    const assetBySymbol = new Map(
      data.assets.map((asset) => [asset.symbol, asset]),
    );
    const orderedKnownAssets = orderedSymbols.flatMap((symbol) => {
      const asset = assetBySymbol.get(symbol);
      return asset ? [asset] : [];
    });
    const orderedKnownSymbols = new Set(
      orderedKnownAssets.map((asset) => asset.symbol),
    );
    const missingAssets = data.assets.filter(
      (asset) => !orderedKnownSymbols.has(asset.symbol),
    );

    return [...orderedKnownAssets, ...missingAssets];
  }, [data.assets, orderedSymbols]);

  const filteredAssets = useMemo(() => {
    if (!normalizedQuery) {
      return orderedAssets;
    }

    return orderedAssets.filter((asset) => {
      return (
        asset.name.toLowerCase().includes(normalizedQuery) ||
        asset.symbol.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [orderedAssets, normalizedQuery]);

  function handleDragEnd(result: DropResult) {
    if (!result.destination || result.destination.index === result.source.index) {
      return;
    }

    const visibleSymbols = filteredAssets.map((asset) => asset.symbol);
    const nextOrder = reorderVisibleSymbols(
      orderedAssets.map((asset) => asset.symbol),
      visibleSymbols,
      result.source.index,
      result.destination.index,
    );

    setOrderedSymbols(nextOrder);
    writeStoredCryptoOrder(nextOrder);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-950 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-slate-800 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-400">
              Coinbase exchange rates
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-slate-100 sm:text-4xl">
              Crypto Dashboard
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Live USD and BTC reference rates for ten major cryptocurrencies.
            </p>
          </div>
          <div className="flex flex-col gap-3 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center">
            <span>Updated {formatFetchedAt(data.fetchedAt)}</span>
            <button
              type="button"
              onClick={() => revalidator.revalidate()}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-sky-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:focus:ring-sky-950"
            >
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        <section className="mt-6 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <SearchFilter value={query} onChange={setQuery} />
          <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {filteredAssets.length} of {data.assets.length} shown
          </div>
        </section>

        {data.failures.length > 0 && (
          <section className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <h2 className="font-semibold">Some rates could not be loaded</h2>
            <p className="mt-1">
              {data.failures.map((failure) => failure.symbol).join(", ")} will
              appear after Coinbase returns valid rate data.
            </p>
          </section>
        )}

        {filteredAssets.length > 0 ? (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable
              droppableId="crypto-dashboard-cards"
              direction="horizontal"
            >
              {(provided) => (
                <section
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                >
                  {filteredAssets.map((asset, index) => (
                    <Draggable
                      key={asset.symbol}
                      draggableId={asset.symbol}
                      index={index}
                    >
                      {(draggableProvided, snapshot) => (
                        <CryptoCard
                          ref={draggableProvided.innerRef}
                          asset={asset}
                          draggableProps={draggableProvided.draggableProps}
                          dragHandleProps={draggableProvided.dragHandleProps}
                          isDragging={snapshot.isDragging}
                        />
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </section>
              )}
            </Droppable>
          </DragDropContext>
        ) : (
          <section className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-100">
              No matching cryptocurrencies
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try searching for a different coin name or symbol.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}

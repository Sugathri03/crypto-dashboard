import { useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { CryptoDashboard } from "~/components/CryptoDashboard";
import { CRYPTO_ASSETS } from "~/lib/crypto-assets";
import { fetchCryptoRateDataWithFailure } from "~/lib/coinbase";
import type { CryptoDashboardLoaderData } from "~/types/crypto";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Crypto Dashboard" },
    {
      name: "description",
      content: "Cryptocurrency exchange rates from Coinbase.",
    },
  ];
}

export async function loader({}: Route.LoaderArgs): Promise<CryptoDashboardLoaderData> {
  const results = await Promise.all(
    CRYPTO_ASSETS.map((asset) => fetchCryptoRateDataWithFailure(asset)),
  );

  const assets = results.flatMap((result) => (result.ok ? [result.data] : []));
  const failures = results.flatMap((result) =>
    result.ok ? [] : [result.failure],
  );

  if (assets.length === 0) {
    throw new Error("Unable to load cryptocurrency exchange rates from Coinbase.");
  }

  return {
    assets,
    failures,
    fetchedAt: new Date().toISOString(),
  };
}

export function HydrateFallback() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-950 dark:bg-slate-950 dark:text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-10 w-72 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-3 h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="mt-6 h-12 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
            />
          ))}
        </section>
      </div>
    </main>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const message = error instanceof Error ? error.message : "Unable to load rates.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <section className="w-full max-w-xl rounded-lg border border-red-200 bg-white p-6 shadow-sm dark:border-red-900/70 dark:bg-slate-900 dark:shadow-none">
        <p className="text-sm font-semibold uppercase tracking-wide text-red-700 dark:text-red-400">
          Coinbase request failed
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-950 dark:text-slate-100">
          Crypto rates unavailable
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {message}
        </p>
      </section>
    </main>
  );
}

export default function Home() {
  const data = useLoaderData<CryptoDashboardLoaderData>();

  return <CryptoDashboard data={data} />;
}

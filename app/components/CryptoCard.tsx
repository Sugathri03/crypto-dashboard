import { forwardRef } from "react";
import type {
  DraggableProvidedDragHandleProps,
  DraggableProvidedDraggableProps,
} from "@hello-pangea/dnd";
import type { CryptoRateData } from "~/types/crypto";

interface CryptoCardProps {
  asset: CryptoRateData;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  draggableProps?: DraggableProvidedDraggableProps;
  isDragging?: boolean;
}

const numberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 8,
});

const usdFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatRate(value: string, formatter: Intl.NumberFormat) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return value;
  }

  return formatter.format(numericValue);
}

export const CryptoCard = forwardRef<HTMLElement, CryptoCardProps>(
  function CryptoCard(
    { asset, dragHandleProps, draggableProps, isDragging = false },
    ref,
  ) {
  return (
    <article
      ref={ref}
      {...draggableProps}
      className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:shadow-none dark:hover:border-slate-700 ${
        isDragging
          ? "scale-[1.01] border-sky-300 shadow-lg dark:border-sky-500 dark:shadow-sky-950/40"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-100">{asset.name}</h2>
          <p className="mt-1 text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {asset.symbol}
          </p>
        </div>
        <span
          {...dragHandleProps}
          className="cursor-grab rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 active:cursor-grabbing dark:bg-slate-800 dark:text-slate-200"
          aria-label={`Drag ${asset.name}`}
        >
          {asset.symbol}
        </span>
      </div>

      <dl className="mt-6 grid gap-4">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            USD rate
          </dt>
          <dd className="mt-1 text-xl font-semibold text-slate-950 dark:text-slate-100">
            {formatRate(asset.usdRate, usdFormat)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            BTC rate
          </dt>
          <dd className="mt-1 break-words text-base font-semibold text-slate-900 dark:text-slate-200">
            {formatRate(asset.btcRate, numberFormat)} BTC
          </dd>
        </div>
      </dl>
    </article>
  );
  },
);

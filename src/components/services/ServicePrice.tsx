import { computeDiscountPercent } from "@/lib/promotions";
import type { Service } from "@/types/database";

function asAmount(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : null;
}

export function ServicePrice({
  service,
  freeText,
  requestText,
}: {
  service: Service;
  freeText: string;
  requestText: string;
}) {
  if (service.is_planned) {
    return (
      <span className="shrink-0 text-sm font-semibold text-foreground/70">
        {freeText}
      </span>
    );
  }

  const price = asAmount(service.price);
  if (price == null) {
    return (
      <span className="min-w-0 text-right text-xs font-semibold text-foreground/40">
        {requestText}
      </span>
    );
  }

  const oldPrice = asAmount(service.old_price);
  const hasDiscount = computeDiscountPercent(price, oldPrice) != null;

  return (
    <span className="inline-flex shrink-0 items-baseline gap-1.5 whitespace-nowrap">
      {hasDiscount && (
        <span className="text-xs font-normal text-foreground/40 line-through">
          {oldPrice} {service.currency}
        </span>
      )}
      <span className="text-sm font-semibold text-brand-yellow-dark">
        {price} {service.currency}
      </span>
    </span>
  );
}

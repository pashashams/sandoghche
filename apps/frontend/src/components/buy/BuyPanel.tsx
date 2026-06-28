"use client";

import { BuyView } from "@/components/buy/BuyView";
import { ResourceGate } from "@/components/app/ResourceGate";
import { IconCoins } from "@/components/ui/icons";
import { useAppResource } from "@/lib/app/useAppResource";
import { fetchPrice } from "@/lib/app/api";

/**
 * Buy (`/app/buy`). Phase 6A loads the display price from the BFF, then renders
 * the quote-preview flow. When the price feed is unavailable the gate shows a
 * controlled, honest message (a quote cannot be locked without a price) instead of
 * a fabricated number.
 */
export function BuyPanel() {
  const resource = useAppResource(fetchPrice);

  return (
    <ResourceGate
      resource={resource}
      signInTitle="برای خرید طلا وارد شوید"
      signInDescription="پس از ورود می‌توانید قیمت لحظه‌ای را ببینید و پیش‌فاکتور خرید بگیرید."
      signInIcon={<IconCoins size={30} />}
      errorMessage="قیمت لحظه‌ای در دسترس نیست؛ کمی بعد دوباره تلاش کنید."
    >
      {(price) => <BuyView price={price} />}
    </ResourceGate>
  );
}

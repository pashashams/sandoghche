"use client";

import { useState } from "react";
import { TransactionsView } from "@/components/transactions/TransactionsView";
import { TrustNote } from "@/components/ui/Layout";
import { ResourceGate } from "@/components/app/ResourceGate";
import { IconList } from "@/components/ui/icons";
import { useAppResource } from "@/lib/app/useAppResource";
import { fetchTransactions } from "@/lib/app/api";

/**
 * Unified transactions screen (`/app/transactions`). Phase 5 reads the full
 * timeline from the BFF; filtering stays client-side in TransactionsView.
 */
export function TransactionsPanel() {
  const resource = useAppResource(fetchTransactions);
  const [nowIso] = useState(() => new Date().toISOString());

  return (
    <ResourceGate
      resource={resource}
      signInTitle="برای مشاهده‌ی تراکنش‌ها وارد شوید"
      signInDescription="نمای یکپارچه‌ی دفتر تراکنش شما پس از ورود نمایش داده می‌شود."
      signInIcon={<IconList size={30} />}
      errorMessage="دریافت تراکنش‌ها ناموفق بود."
    >
      {(items) => (
        <>
          <TransactionsView items={items} nowIso={nowIso} />
          <div className="px-4 pb-4 pt-2">
            <TrustNote>
              مقادیر «محاسباتی» از دفتر تراکنش مشتق می‌شوند؛ علامت + برای واریز و − برای برداشت است.
            </TrustNote>
          </div>
        </>
      )}
    </ResourceGate>
  );
}

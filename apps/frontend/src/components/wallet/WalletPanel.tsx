"use client";

import { WalletView } from "@/components/wallet/WalletView";
import { ResourceGate } from "@/components/app/ResourceGate";
import { IconWallet } from "@/components/ui/icons";
import { useAppResource } from "@/lib/app/useAppResource";
import { fetchWallet } from "@/lib/app/api";

/**
 * Rial wallet (`/app/wallet`). Phase 5 reads the derived balance + recent
 * deposits/withdrawals from the BFF, then renders WalletView. P5A wallet
 * mutations go through BFF routes and refresh the derived read model.
 */
export function WalletPanel() {
  const resource = useAppResource(fetchWallet);

  return (
    <ResourceGate
      resource={resource}
      signInTitle="برای مشاهده‌ی کیف پول وارد شوید"
      signInDescription="موجودی ریالی و تاریخچه‌ی واریز و برداشت شما پس از ورود نمایش داده می‌شود."
      signInIcon={<IconWallet size={30} />}
      errorMessage="دریافت اطلاعات کیف پول ناموفق بود."
    >
      {(d, reload) => (
        <WalletView
          wallet={d.wallet}
          deposits={d.deposits}
          withdrawals={d.withdrawals}
          onRefresh={reload}
        />
      )}
    </ResourceGate>
  );
}

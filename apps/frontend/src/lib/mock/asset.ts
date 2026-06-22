import { GRAM_IN_BASE, type AssetProduct } from "@/lib/types";

/** The only tradable asset in the MVP (fixture GOLD18). Mock-only. */
export const mockAsset: AssetProduct = {
  assetCode: "GOLD18",
  nameFa: "طلای آب‌شده ۱۸ عیار",
  baseUnit: "µg",
  gramUnitScale: GRAM_IN_BASE,
  isTradable: true,
};

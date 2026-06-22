import { NextResponse } from "next/server";
import { ok } from "@/lib/bff/envelope";
import { mockKyc, mockProfile } from "@/lib/mock";

/**
 * BFF: GET /api/profile/me → masked profile + KYC (docs 006 §6 Profile/KYC).
 * P3 mock; P4 proxies `profile.get_me`. Only the modelled view is returned (§8).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    ok({
      profile: {
        fullNameFa: mockProfile.fullNameFa,
        mobileMasked: mockProfile.mobileMasked,
        nationalIdMasked: mockProfile.nationalIdMasked,
        joinedAt: mockProfile.joinedAt,
      },
      kyc: mockKyc,
    }),
  );
}

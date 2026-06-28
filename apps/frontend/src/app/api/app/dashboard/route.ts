import { getIdentityBackend } from "@/lib/bff/identityBackend";
import { getAppDataBackend } from "@/lib/bff/appDataBackend";
import { handle, jsonOk, requireSession } from "@/lib/bff/routeHelpers";

/**
 * GET /api/app/dashboard — the aggregate `DashboardData` for `/app/home`.
 * Composes REAL identity (masked profile + KYC, from the identity backend) with
 * the financial bundle (from the app-data backend: demo when KYC-verified in the
 * sandbox, honest empty otherwise). Internal ledger keys are never exposed.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const res = await requireSession();
    if ("response" in res) return res.response;

    const actor = res.session.customer;
    const verified = res.session.kycStatus === "VERIFIED";

    const identity = await getIdentityBackend();
    const [profile, kyc] = await Promise.all([
      identity.getProfile(actor),
      identity.getKycStatus(actor),
    ]);

    const appData = await getAppDataBackend();
    const data = await appData.getDashboard(actor, { profile, kyc }, { verified });
    return jsonOk(data);
  });
}

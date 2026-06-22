import { redirect } from "next/navigation";

// P3 shell entrypoint: there is no marketing/landing surface yet. Send visitors
// straight into the customer app home (mock-only).
export default function RootPage() {
  redirect("/app/home");
}

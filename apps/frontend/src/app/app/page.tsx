import { redirect } from "next/navigation";

// `/app` is the shell entry; the dashboard lives at `/app/home` (docs 002 §7).
export default function AppIndex() {
  redirect("/app/home");
}

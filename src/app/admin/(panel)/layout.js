import { redirect } from "next/navigation";
import { getSession } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const { user, profile } = await getSession();
  if (!user) redirect("/login?next=/admin");
  if (profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-5xl">🔒</p>
        <h1 className="mt-4 font-display text-2xl font-bold">Kitchen staff only</h1>
        <p className="mt-2 text-ink/60">
          Your account doesn&apos;t have admin access. Ask the canteen owner for an invite code.
        </p>
      </div>
    );
  }
  return <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>;
}

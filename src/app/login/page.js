import { redirect } from "next/navigation";
import { AuthForm, AuthLink } from "@/components/auth/AuthForm";
import { login } from "@/app/auth/actions";
import { getSession } from "@/lib/supabase/server";
import { safeNext } from "@/lib/format";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const safe = safeNext(next, "");
  const { user, profile } = await getSession();
  if (user) redirect(safe || (profile?.role === "admin" ? "/admin" : "/menu"));

  return (
    <AuthForm
      action={login}
      title="Welcome back"
      subtitle="Log in to order and track your food."
      fields={["email", "password"]}
      submitLabel="Log in"
      next={safe}
      footer={
        <>
          New here?{" "}
          <AuthLink href={safe ? `/signup?next=${encodeURIComponent(safe)}` : "/signup"}>
            Create an account
          </AuthLink>
        </>
      }
    />
  );
}

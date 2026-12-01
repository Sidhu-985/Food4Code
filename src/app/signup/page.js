import { redirect } from "next/navigation";
import { AuthForm, AuthLink } from "@/components/auth/AuthForm";
import { signup } from "@/app/auth/actions";
import { getSession } from "@/lib/supabase/server";
import { safeNext } from "@/lib/format";

export const metadata = { title: "Sign up" };

export default async function SignupPage({ searchParams }) {
  const { next } = await searchParams;
  const safe = safeNext(next);
  const { user } = await getSession();
  if (user) redirect(safe);

  return (
    <AuthForm
      action={signup}
      title="Create your account"
      subtitle="Takes ten seconds. Then order away."
      fields={["full_name", "email", "new_password"]}
      submitLabel="Sign up"
      next={safe}
      footer={
        <>
          Already have an account? <AuthLink href="/login">Log in</AuthLink>
          <br />
          <span className="mt-2 inline-block">
            Kitchen staff? <AuthLink href="/admin/signup">Admin sign-up</AuthLink>
          </span>
        </>
      }
    />
  );
}

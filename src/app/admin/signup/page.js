import { AuthForm, AuthLink } from "@/components/auth/AuthForm";
import { adminSignup } from "@/app/auth/actions";

export const metadata = { title: "Admin sign-up" };

export default function AdminSignupPage() {
  return (
    <AuthForm
      action={adminSignup}
      title="Kitchen staff sign-up"
      subtitle="You need the invite code from the canteen owner."
      fields={["full_name", "email", "new_password", "invite_code"]}
      submitLabel="Create admin account"
      footer={
        <>
          Already have one? <AuthLink href="/login">Log in</AuthLink>
        </>
      }
    />
  );
}

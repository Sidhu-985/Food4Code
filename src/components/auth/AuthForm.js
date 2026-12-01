"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";

const FIELD_PROPS = {
  full_name: { label: "Your name", type: "text", autoComplete: "name" },
  email: { label: "Email", type: "email", autoComplete: "email" },
  password: { label: "Password", type: "password", autoComplete: "current-password", minLength: 6 },
  new_password: { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 6 },
  invite_code: { label: "Admin invite code", type: "password", autoComplete: "off" },
};

export function AuthForm({ action, title, subtitle, fields, submitLabel, next, footer }) {
  const [state, formAction] = useActionState(action, null);

  return (
    <div className="grid min-h-[calc(100vh-4rem)] md:grid-cols-2">
      <div className="hidden p-4 md:block">
        <BackgroundGradientAnimation
          containerClassName="h-full w-full rounded-[2rem]"
          className="absolute inset-0 z-10 flex items-end p-10"
          interactive={false}
        >
          <p className="max-w-sm font-display text-4xl font-bold leading-tight text-white">
            Hot food, no queue. 🥥
          </p>
        </BackgroundGradientAnimation>
      </div>

      <div className="flex items-center justify-center px-4 py-12">
        <form action={formAction} className="w-full max-w-sm">
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-ink/60">{subtitle}</p>}

          <div className="mt-8 flex flex-col gap-4">
            {fields.map((key) => {
              const { label, name = key, ...input } = FIELD_PROPS[key];
              return (
                <label key={key} className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">{label}</span>
                  <input
                    name={name}
                    required
                    defaultValue={state?.values?.[name] ?? ""}
                    {...input}
                    className="h-12 rounded-2xl bg-white px-4 outline-none ring-1 ring-ink/10 transition focus:ring-2 focus:ring-coral/50"
                  />
                </label>
              );
            })}
            {next && <input type="hidden" name="next" value={next} />}
          </div>

          {state?.error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {state.error}
            </p>
          )}
          {state?.message && (
            <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              {state.message}
            </p>
          )}

          <SubmitButton label={submitLabel} />
          {footer && <div className="mt-6 text-center text-sm text-ink/60">{footer}</div>}
        </form>
      </div>
    </div>
  );
}

function SubmitButton({ label }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="mt-6 h-12 w-full rounded-full bg-ink font-semibold text-cream transition hover:bg-coral disabled:opacity-60"
    >
      {pending ? "Just a sec…" : label}
    </button>
  );
}

export function AuthLink({ href, children }) {
  return (
    <Link href={href} className="font-semibold text-coral hover:underline">
      {children}
    </Link>
  );
}

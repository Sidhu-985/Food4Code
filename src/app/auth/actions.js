"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/format";

const read = (formData, key) => String(formData.get(key) ?? "").trim();

// Return the error plus non-secret fields so the form can refill them (React resets forms after actions).
const fail = (error, formData) => ({
  error,
  values: { full_name: read(formData, "full_name"), email: read(formData, "email") },
});

function validateCredentials(email, password) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}

export async function login(_prev, formData) {
  const email = read(formData, "email");
  const password = String(formData.get("password") ?? "");
  const next = safeNext(read(formData, "next"), "");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail(error.message, formData);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  revalidatePath("/", "layout");
  redirect(next || (profile?.role === "admin" ? "/admin" : "/menu"));
}

export async function signup(_prev, formData) {
  const fullName = read(formData, "full_name");
  const email = read(formData, "email");
  const password = String(formData.get("password") ?? "");
  const next = safeNext(read(formData, "next"));

  if (!fullName) return fail("Tell us your name.", formData);
  const invalid = validateCredentials(email, password);
  if (invalid) return fail(invalid, formData);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) return fail(error.message, formData);

  // Projects with "Confirm email" on return no session until the link is clicked.
  if (!data.session) {
    return { message: "Check your inbox to confirm your email, then log in." };
  }

  revalidatePath("/", "layout");
  redirect(next);
}

function inviteCodeMatches(code) {
  const expected = process.env.ADMIN_INVITE_CODE;
  if (!expected || !code) return false;
  const a = Buffer.from(code);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function adminSignup(_prev, formData) {
  const fullName = read(formData, "full_name");
  const email = read(formData, "email");
  const password = String(formData.get("password") ?? "");
  const code = read(formData, "invite_code");

  if (!process.env.ADMIN_INVITE_CODE || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return fail("Admin sign-up is not configured on this server.", formData);
  }
  if (!inviteCodeMatches(code)) return fail("That invite code is not valid.", formData);
  if (!fullName) return fail("Tell us your name.", formData);
  const invalid = validateCredentials(email, password);
  if (invalid) return fail(invalid, formData);

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (createError) return fail(createError.message, formData);

  const { error: roleError } = await admin
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", created.user.id);
  if (roleError) return fail(roleError.message, formData);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail(error.message, formData);

  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).delete("coconut_view");
  revalidatePath("/", "layout");
  redirect("/");
}

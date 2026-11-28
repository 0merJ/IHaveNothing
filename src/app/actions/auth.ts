"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";

export type AuthFormState = {
  error?: string;
  message?: string;
};

function readCredentials(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") {
    return null;
  }

  const normalizedEmail = email.trim();
  if (!normalizedEmail || !password) {
    return null;
  }

  return { email: normalizedEmail, password };
}

export async function signIn(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!getSupabaseEnvironment()) {
    return { error: "Authentication is unavailable until Supabase is configured." };
  }

  const credentials = readCredentials(formData);
  if (!credentials) {
    return { error: "Enter a valid email address and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(credentials);

  if (error) {
    console.error("Supabase sign-in failed:", error.message);
    return { error: "We couldn't sign you in with those details. Please try again." };
  }

  redirect("/app");
}

export async function signUp(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const environment = getSupabaseEnvironment();
  if (!environment) {
    return { error: "Authentication is unavailable until Supabase is configured." };
  }

  const credentials = readCredentials(formData);
  if (!credentials) {
    return { error: "Enter a valid email address and password." };
  }

  if (credentials.password.length < 8) {
    return { error: "Use a password with at least 8 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...credentials,
    options: {
      emailRedirectTo: new URL("/auth/callback", environment.siteUrl).toString(),
    },
  });

  if (error) {
    console.error("Supabase sign-up failed:", error.message);
    return {
      error: "We couldn't create an account with those details. Please try again.",
    };
  }

  if (!data.session) {
    return {
      message: "Check your email for a confirmation link to finish creating your account.",
    };
  }

  redirect("/app");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }

  redirect("/");
}

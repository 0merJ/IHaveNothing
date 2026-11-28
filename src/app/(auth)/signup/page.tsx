import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Create an account",
};

export const dynamic = "force-dynamic";

export default function SignupPage() {
  return <AuthForm configured={isSupabaseConfigured()} mode="signup" />;
}

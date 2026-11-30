import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://kbjniieckdafpulhbkln.supabase.co";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_EFXlqx5VWRymRmRDeRoQTA_RuvgoQ68";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

/**
 * Register a user directly in Supabase Auth
 */
export async function supabaseSignUp({
  email,
  password,
  fullName,
  phone,
  accountNumber,
}: {
  email: string;
  password: string;
  fullName: string;
  phone?: string | null;
  accountNumber?: string | null;
}) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone ?? "",
          account_number: accountNumber ?? "",
        },
      },
    });

    if (error) {
      // If user already registered in Supabase, that is acceptable for syncing
      console.warn("Supabase signUp warning:", error.message);
      return { ok: false, error: error.message, data: null };
    }

    return { ok: true, data: data?.user ?? null, error: null };
  } catch (err: any) {
    console.error("Supabase signUp exception:", err);
    return { ok: false, error: err?.message ?? "Supabase signup failed", data: null };
  }
}

/**
 * Sign in a user with Supabase Auth
 */
export async function supabaseSignIn({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { ok: false, error: error.message, data: null };
    }

    return { ok: true, data, error: null };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? "Supabase signin failed", data: null };
  }
}

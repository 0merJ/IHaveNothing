export function isSupabaseSecretKey(key: unknown): key is string;
export function getAdminClientOptions(): {
  auth: {
    autoRefreshToken: false;
    persistSession: false;
    detectSessionInUrl: false;
  };
};

const secretKeyPrefix = "sb_secret_";

export function isSupabaseSecretKey(key) {
  return (
    typeof key === "string" &&
    key.startsWith(secretKeyPrefix) &&
    key.length > secretKeyPrefix.length &&
    !/[\u0000-\u0020\u007f]/.test(key)
  );
}

export function getAdminClientOptions() {
  return {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  };
}

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: getEnvVar(
    "NEXT_PUBLIC_SUPABASE_URL",
    process.env.NEXT_PUBLIC_SUPABASE_URL
  ),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: getEnvVar(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ),
} as const;

function getEnvVar(key: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Environment variable ${key} is missing`);
  }
  return value;
}

// Server-only environment. On Vercel these come from project environment
// variables. Locally, Vite loads them from app/.env.
export type AppEnv = {
  ADMIN_PASSWORD?: string;
  TURSO_DATABASE_URL?: string;
  TURSO_AUTH_TOKEN?: string;
};

export function bindings(): AppEnv {
  return {
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    TURSO_DATABASE_URL: process.env.TURSO_DATABASE_URL,
    TURSO_AUTH_TOKEN: process.env.TURSO_AUTH_TOKEN,
  };
}

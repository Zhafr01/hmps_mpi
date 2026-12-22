import dotenv from "dotenv";

// 1. Load backend/.env (PORT, CORS_ORIGIN, ADMIN_PASSWORD, optional local DB override)
dotenv.config({ path: new URL("./.env", import.meta.url) });

// 2. Fallback to root .env.local and .env (populated by `neon deploy` / `neon env pull`)
dotenv.config({ path: new URL("../.env.local", import.meta.url) });
dotenv.config({ path: new URL("../.env", import.meta.url) });

// Loads environment variables for standalone Node scripts (seed / export),
// the same way Next.js does: values in .env.local win over values in .env.
// Import this file FIRST so the variables exist before anything else runs.
import dotenv from "dotenv";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ path: ".env", quiet: true });

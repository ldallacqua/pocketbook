import { fileURLToPath } from "node:url";

// Where the SQL migrations live. Kept out of the package entry point: bundlers treat
// `new URL(..., import.meta.url)` as an asset to include, and the web app never needs it.
export const MIGRATIONS_DIR = fileURLToPath(new URL("../migrations", import.meta.url));

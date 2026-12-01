import { defineConfig } from "drizzle-kit";

// `pnpm db:generate` writes a new SQL migration from the schema diff. Never edit an applied one.
export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/schema.ts", "./src/auth-schema.ts"],
  out: "./migrations",
  strict: true,
  verbose: true,
});

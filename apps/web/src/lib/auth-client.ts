import { passkeyClient } from "@better-auth/passkey/client";
import { createAuthClient } from "better-auth/react";

/** Browser side of Better Auth. Same origin as the app, so no base URL is needed. */
export const authClient = createAuthClient({ plugins: [passkeyClient()] });

/** Kept in sync with the server (src/server/auth.ts); the password manager stores it. */
export const OWNER_EMAIL = "owner@pocketbook.local";

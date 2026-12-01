"use client";

import { KeyRound, LogOut, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";

type Passkey = { id: string; name?: string | null; createdAt?: Date | string | null };

// Serious screen: clear and still (design §12.4).
export function SecurityPanel() {
  const t = useTranslations("settings");
  const format = useFormatter();
  const router = useRouter();
  const [passkeys, setPasskeys] = useState<Passkey[] | null>(null);
  const [message, setMessage] = useState<"passkeyAdded" | "passkeyFailed" | null>(null);

  const load = useCallback(async () => {
    const { data } = await authClient.passkey.listUserPasskeys();
    setPasskeys((data as Passkey[] | null) ?? []);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function add() {
    setMessage(null);
    const name = t("passkeyName", { date: format.dateTime(new Date(), { dateStyle: "medium" }) });
    const result = await authClient.passkey.addPasskey({ name });
    setMessage(result?.error ? "passkeyFailed" : "passkeyAdded");
    await load();
  }

  async function remove(id: string) {
    await authClient.passkey.deletePasskey({ id });
    await load();
  }

  async function signOut() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-title-3">{t("passkeys")}</h3>
          <p className="text-body-sm text-muted-foreground">{t("passkeysBody")}</p>
        </div>
        {passkeys && passkeys.length === 0 && <p className="text-body-sm">{t("noPasskeys")}</p>}
        {passkeys && passkeys.length > 0 && (
          <ul className="flex flex-col divide-y divide-border">
            {passkeys.map((passkey) => (
              <li key={passkey.id} className="flex min-h-14 items-center gap-3">
                <KeyRound className="size-5 text-muted-foreground" aria-hidden />
                <span className="flex-1 text-body">{passkey.name}</span>
                <Button variant="ghost" onClick={() => remove(passkey.id)}>
                  <Trash2 aria-hidden />
                  {t("removePasskey")}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {message === "passkeyAdded" && <Alert tone="info">{t("passkeyAdded")}</Alert>}
        {message === "passkeyFailed" && <Alert tone="danger">{t("passkeyFailed")}</Alert>}
        <Button variant="outline" onClick={add} className="self-start">
          <KeyRound aria-hidden />
          {t("addPasskey")}
        </Button>
      </Card>
      <Button variant="outline" onClick={signOut} className="self-start">
        <LogOut aria-hidden />
        {t("signOut")}
      </Button>
    </div>
  );
}

"use client";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useEffect, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient, OWNER_EMAIL } from "@/lib/auth-client";

type Problem = "wrongPassword" | "unreachable" | "passkeyFailed" | null;

// Serious screen: no delight and no motion beyond focus (design §6.1, §12.4).
export function LoginForm({ offerPasskey }: { offerPasskey: boolean }) {
  const t = useTranslations("login");
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (retryAt === null) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [retryAt]);
  const secondsLeft = retryAt === null ? 0 : Math.max(0, Math.ceil((retryAt - now) / 1000));

  const enter = () => {
    router.replace("/");
    router.refresh();
  };

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || secondsLeft > 0 || password === "") return;
    setBusy(true);
    setProblem(null);
    try {
      let wait = 0;
      const { error } = await authClient.signIn.email(
        { email: OWNER_EMAIL, password, rememberMe: remember },
        {
          onError(context) {
            if (context.response.status === 429) {
              wait = Number(context.response.headers.get("X-Retry-After") ?? 30);
            }
          },
        },
      );
      if (!error) return enter();
      if (wait > 0) {
        setRetryAt(Date.now() + wait * 1000);
        setNow(Date.now());
      } else setProblem(error.status && error.status < 500 ? "wrongPassword" : "unreachable");
    } catch {
      setProblem("unreachable");
    } finally {
      setBusy(false);
    }
  }

  async function onPasskey() {
    setProblem(null);
    try {
      const result = await authClient.signIn.passkey();
      if (result?.error) setProblem("passkeyFailed");
      else enter();
    } catch {
      setProblem("passkeyFailed");
    }
  }

  return (
    <Card className="flex flex-col gap-6 border-0 bg-transparent p-0 shadow-none lg:border lg:bg-card lg:p-8 lg:shadow-[0_1px_2px_oklch(0.26_0.035_264/0.05)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-accent text-primary">
          <LockKeyhole className="size-8" aria-hidden />
        </span>
        <h1 className="text-title-1">{t("title")}</h1>
      </div>

      <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        {/* Lets password managers save and fill the single account. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          value={OWNER_EMAIL}
          readOnly
          hidden
        />
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">{t("password")}</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password webauthn"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={problem === "wrongPassword" || undefined}
              aria-describedby={problem ? "login-problem" : undefined}
              className="pr-12"
              required
              autoFocus
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-0.5 -translate-y-1/2"
              aria-label={visible ? t("hidePassword") : t("showPassword")}
              onClick={() => setVisible((value) => !value)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {problem === "wrongPassword" && (
            <p id="login-problem" className="text-body-sm text-danger">
              {t("wrongPassword")}
            </p>
          )}
          {secondsLeft > 0 && (
            <p id="login-problem" className="text-body-sm text-danger" aria-live="polite">
              {t("tooManyAttempts", { seconds: secondsLeft })}
            </p>
          )}
        </div>

        <div className="flex min-h-11 items-center gap-3">
          <Checkbox
            id="remember"
            checked={remember}
            onCheckedChange={(value) => setRemember(value === true)}
          />
          <Label htmlFor="remember" className="font-normal">
            {t("remember")}
          </Label>
        </div>

        {problem === "unreachable" && <Alert tone="danger">{t("unreachable")}</Alert>}
        {problem === "passkeyFailed" && <Alert tone="danger">{t("passkeyFailed")}</Alert>}

        <Button type="submit" size="lg" disabled={busy || secondsLeft > 0}>
          {t("submit")}
        </Button>
        {offerPasskey && (
          <Button type="button" variant="outline" size="lg" onClick={onPasskey}>
            {t("passkey")}
          </Button>
        )}
      </form>
    </Card>
  );
}

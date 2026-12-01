"use client";

import { NotebookPen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient, OWNER_EMAIL } from "@/lib/auth-client";

const TOTAL_STEPS = 2;

export function WelcomeFlow({ minLength }: { minLength: number }) {
  const t = useTranslations("welcome");
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [problem, setProblem] = useState<"tooShort" | "mismatch" | "failed" | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password.length < minLength) return setProblem("tooShort");
    if (password !== confirm) return setProblem("mismatch");
    setBusy(true);
    setProblem(null);
    try {
      const { error } = await authClient.signUp.email({
        email: OWNER_EMAIL,
        password,
        name: "Owner",
      });
      if (error) return setProblem("failed");
      router.replace("/");
      router.refresh();
    } catch {
      setProblem("failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-caption text-muted-foreground">
        {t("step", { current: step, total: TOTAL_STEPS })}
      </p>
      <div className="h-1 overflow-hidden rounded-chip bg-muted" aria-hidden>
        <div
          className="h-full origin-left rounded-chip bg-primary transition-transform duration-(--duration-spring-gentle) ease-(--ease-spring-gentle) motion-reduce:transition-none"
          style={{ transform: `scaleX(${step / TOTAL_STEPS})` }}
        />
      </div>

      {step === 1 ? (
        <div className="flex flex-col gap-6">
          <span className="grid size-16 place-items-center rounded-full bg-accent text-primary">
            <NotebookPen className="size-8" aria-hidden />
          </span>
          <h1 className="text-title-1">{t("title")}</h1>
          <p className="text-body">{t("body")}</p>
          <Button size="lg" onClick={() => setStep(2)}>
            {t("start")}
          </Button>
        </div>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <h1 className="text-title-1">{t("passwordTitle")}</h1>
          <p className="text-body text-muted-foreground">{t("passwordBody")}</p>
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={OWNER_EMAIL}
            readOnly
            hidden
          />
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">{t("password")}</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={problem === "tooShort" || undefined}
              aria-describedby="password-hint"
              autoFocus
            />
            <p
              id="password-hint"
              className={
                problem === "tooShort"
                  ? "text-body-sm text-danger"
                  : "text-body-sm text-muted-foreground"
              }
            >
              {problem === "tooShort" ? t("tooShort") : t("hint")}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-password">{t("confirm")}</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              aria-invalid={problem === "mismatch" || undefined}
            />
            {problem === "mismatch" && <p className="text-body-sm text-danger">{t("mismatch")}</p>}
          </div>
          {problem === "failed" && <Alert tone="danger">{t("failed")}</Alert>}
          <Button type="submit" size="lg" disabled={busy}>
            {t("submit")}
          </Button>
        </form>
      )}
    </div>
  );
}

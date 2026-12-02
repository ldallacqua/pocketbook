"use client";

import { MotionConfig, m } from "motion/react";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { duration, ease, type SpringName, spring, staggerDelay } from "@/lib/motion/tokens";

const SPEEDS = { "1": 1, "0.5": 0.5, "0.25": 0.25 } as const;
type Speed = keyof typeof SPEEDS;
const CATALOG = [
  "M1",
  "M2",
  "M3",
  "M3b",
  "M4",
  "M5",
  "M6",
  "M7",
  "M7b",
  "M8",
  "M9",
  "M10",
  "M11",
  "M12",
  "M13",
  "M14",
  "M15",
  "M16",
  "M17",
  "M18",
] as const;
/** Catalog rows already used somewhere in the app. */
const IN_USE = new Set(["M2", "M3", "M4", "M5", "M6", "M9", "M10", "M11", "M15", "M16"]);

function SpringRow({ name, slowdown }: { name: SpringName; slowdown: number }) {
  const t = useTranslations("devMotion");
  const [moved, setMoved] = useState(false);
  const token = spring[name];
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3 first:border-0 first:pt-0">
      <div className="flex items-center justify-between gap-2">
        <code className="font-mono text-body-sm">spring.{name}</code>
        <span className="text-caption text-muted-foreground tabular-nums">
          vd {token.visualDuration} · bounce {token.bounce}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={() => setMoved((value) => !value)}>
          ▶ {t("play")}
        </Button>
        <div className="relative h-12 flex-1">
          <m.div
            className="absolute size-12 rounded-lg bg-primary"
            animate={{ x: moved ? 160 : 0 }}
            transition={{ ...token, visualDuration: token.visualDuration * slowdown }}
          />
        </div>
      </div>
    </div>
  );
}

function TabularCheck() {
  const t = useTranslations("devMotion");
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);
  const [same, setSame] = useState<boolean | null>(null);
  useLayoutEffect(() => {
    // Wait for the web font, then compare the rendered widths (design §3.1).
    void document.fonts.ready.then(() => {
      if (a.current && b.current) setSame(a.current.offsetWidth === b.current.offsetWidth);
    });
  }, []);
  return (
    <Card className="flex flex-col gap-2">
      <h2 className="text-title-3">{t("typography")}</h2>
      <p className="text-body-sm text-muted-foreground">{t("tabularCheck")}</p>
      <div className="flex flex-col items-start gap-1 text-money-hero">
        <span ref={a}>1.111,11</span>
        <span ref={b}>8.888,88</span>
      </div>
      <p className="text-label" data-testid="tabular-result">
        {same === null ? "…" : same ? "✓" : "✗"}
      </p>
    </Card>
  );
}

export function MotionLab() {
  const t = useTranslations("devMotion");
  const [reduce, setReduce] = useState(false);
  const [speed, setSpeed] = useState<Speed>("1");
  const [replay, setReplay] = useState(0);
  const slowdown = 1 / SPEEDS[speed];

  return (
    <MotionConfig reducedMotion={reduce ? "always" : "user"}>
      <div className="sticky top-0 z-10 -mx-4 mb-4 flex flex-wrap items-center gap-4 bg-background/92 px-4 py-3 lg:mx-0 lg:rounded-xl lg:border lg:border-border">
        <div className="flex min-h-11 items-center gap-3">
          <Checkbox
            id="lab-reduce"
            checked={reduce}
            onCheckedChange={(value) => setReduce(value === true)}
          />
          <Label htmlFor="lab-reduce">{t("reduce")}</Label>
        </div>
        <div className="flex items-center gap-3">
          <span id="lab-speed" className="text-label">
            {t("speed")}
          </span>
          <ToggleGroup
            type="single"
            aria-labelledby="lab-speed"
            value={speed}
            onValueChange={(value) => value && setSpeed(value as Speed)}
          >
            <ToggleGroupItem value="1">1×</ToggleGroupItem>
            <ToggleGroupItem value="0.5">0,5×</ToggleGroupItem>
            <ToggleGroupItem value="0.25">0,25×</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <Card className="flex flex-col gap-3">
            <h2 className="text-title-3">{t("springs")}</h2>
            {(Object.keys(spring) as SpringName[]).map((name) => (
              <SpringRow key={name} name={name} slowdown={slowdown} />
            ))}
          </Card>
          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-title-3">
                {t("durations")} · {t("stagger")}
              </h2>
              <Button variant="secondary" onClick={() => setReplay((value) => value + 1)}>
                ▶ {t("play")}
              </Button>
            </div>
            {(Object.entries(duration) as [string, number][]).map(([name, seconds]) => (
              <div key={`${name}-${replay}`} className="flex items-center gap-3">
                <code className="w-28 font-mono text-caption">{name}</code>
                <div className="relative h-2 flex-1 overflow-hidden rounded-chip bg-muted">
                  <m.div
                    className="absolute inset-y-0 left-0 w-full origin-left rounded-chip bg-primary"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: seconds * slowdown, ease: ease.out }}
                  />
                </div>
              </div>
            ))}
            <div className="flex gap-2 pt-2" key={`dots-${replay}`}>
              {Array.from({ length: 8 }, (_, index) => (
                <m.span
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed demo dots
                  key={index}
                  className="size-4 rounded-full bg-primary"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring.smooth, delay: staggerDelay("list", index) * slowdown }}
                />
              ))}
            </div>
          </Card>
          <TabularCheck />
        </div>

        <Card className="flex flex-col gap-2">
          <h2 className="text-title-3">{t("catalog")}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {CATALOG.map((id) => (
              <li key={id} className="rounded-md border border-border p-3">
                <p className="text-label">
                  {id} · {t(`items.${id}`)}
                </p>
                <p className="text-caption text-muted-foreground">
                  {IN_USE.has(id) ? t("inUse") : t("catalogSoon")}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </MotionConfig>
  );
}

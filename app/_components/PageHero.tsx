"use client";

import { AnimatedBackground } from "@/app/_components/AnimatedBackground";
import { Reveal } from "@/app/_components/Reveal";

export function PageHero({
  kicker,
  title,
  description,
  actions,
  variant = "animated",
}: {
  kicker?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  variant?: "animated" | "plain";
}) {
  return (
    <div className="glow-card relative overflow-hidden rounded-2xl p-7 sm:p-8">
      {variant === "animated" ? <AnimatedBackground /> : null}
      <Reveal>
        {kicker ? (
          <p className="relative text-xs font-medium tracking-wide muted">
            {kicker}
          </p>
        ) : null}
        <div className="relative mt-1 grid gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            <span className="gradient-text">{title}</span>
          </h1>
          {description ? (
            <p className="max-w-2xl text-sm leading-7 muted">
              {description}
            </p>
          ) : null}
          {actions ? <div className="mt-2 flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </Reveal>
    </div>
  );
}


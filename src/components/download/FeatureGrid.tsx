"use client";

import React from "react";
import {
  BookOpen,
  CalendarCheck,
  FileCog,
  Mic,
  Users,
  UsersRound,
} from "lucide-react";

interface AppFeature {
  title: string;
  description: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "primary" | "secondary";
}

/**
 * Features verified directly against the Avenito Android codebase
 * (app/src/main/java/com/learnito/app/).
 */
const VERIFIED_FEATURES: AppFeature[] = [
  {
    title: "Student Community",
    description:
      "Sign in securely with Google or email, manage your student profile, and share study documents directly with peers.",
    tag: "Community",
    icon: Users,
    accent: "primary",
  },
  {
    title: "Public Learning Groups",
    description:
      "Create and join study groups, upload PDFs and images, collaborate with group admins, and organize shared resources.",
    tag: "Groups",
    icon: UsersRound,
    accent: "secondary",
  },
  {
    title: "PDF Library & Offline Vault",
    description:
      "Read and organize personal PDFs locally with Room caching and an offline vault that stays private on your device.",
    tag: "Library",
    icon: BookOpen,
    accent: "primary",
  },
  {
    title: "15 Offline PDF Smart Tools",
    description:
      "Merge, split, compress, edit, rotate, add watermarks or page numbers, and convert images to PDF completely offline.",
    tag: "PDF Toolkit",
    icon: FileCog,
    accent: "secondary",
  },
  {
    title: "Planner, CGPA & Widgets",
    description:
      "Track daily tasks with smart alarms, calculate CGPA, and access tasks or PDF tools straight from home-screen widgets.",
    tag: "Smart Tools",
    icon: CalendarCheck,
    accent: "primary",
  },
  {
    title: "ORA Assistant",
    description:
      "On-device voice task capture powered by Whisper STT with optional LiteRT-LM understanding and scheduled reminders.",
    tag: "On-Device AI",
    icon: Mic,
    accent: "secondary",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#21F1A8] uppercase">
            Built for Students
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Everything you need, in one calm workspace.
          </h2>
          <p className="mt-4 text-base text-[#A1AAB5]">
            Every feature listed below is implemented directly in the Avenito Android
            application—combining offline-first speed with connected study groups.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VERIFIED_FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isPrimary = feature.accent === "primary";
            return (
              <article
                key={feature.title}
                className="av-glass av-glass-hover group flex h-full flex-col rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                      isPrimary
                        ? "border-[#21F1A8]/25 bg-[#21F1A8]/10 text-[#21F1A8]"
                        : "border-[#E4FD97]/25 bg-[#E4FD97]/10 text-[#E4FD97]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-wide text-[#A1AAB5]">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1AAB5]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import { ImagePlus, Smartphone } from "lucide-react";

interface ScreenshotSlot {
  id: string;
  label: string;
  caption: string;
  expectedFile: string;
}

/**
 * Real screenshots are not bundled in the repository yet.
 * These clearly labeled placeholder frames avoid showing fabricated UI mockups
 * and document exactly where real device captures should be placed later.
 */
const SCREENSHOT_SLOTS: ScreenshotSlot[] = [
  {
    id: "home",
    label: "Home & Planner",
    caption: "Daily tasks, quick access, and widgets",
    expectedFile: "public/images/screenshots/home.png",
  },
  {
    id: "community",
    label: "Learning Groups",
    caption: "Student community & shared study files",
    expectedFile: "public/images/screenshots/groups.png",
  },
  {
    id: "library",
    label: "PDF Library",
    caption: "Local shelf, reader & offline vault",
    expectedFile: "public/images/screenshots/library.png",
  },
  {
    id: "ora",
    label: "PDF Tools & ORA",
    caption: "15 offline PDF tools & voice assistant",
    expectedFile: "public/images/screenshots/tools.png",
  },
];

export function AppScreenshotGallery() {
  return (
    <section id="screenshots" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-[0.2em] text-[#E4FD97] uppercase">
              App Preview
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Designed for clarity on Android.
            </h2>
            <p className="mt-3 text-sm text-[#A1AAB5] sm:text-base">
              Real application screenshots will appear here once captured from a
              device build. No synthetic mockups are shown as real app screens.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-[#111720]/80 px-3 py-1.5 font-mono text-[11px] text-[#A1AAB5]">
            <Smartphone className="h-3.5 w-3.5 text-[#21F1A8]" />
            Screenshot slots ready
          </span>
        </div>

        <div className="av-scrollbar-hide mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
          {SCREENSHOT_SLOTS.map((slot) => (
            <div
              key={slot.id}
              className="av-phone-frame w-[250px] shrink-0 snap-center p-3 transition duration-300 hover:-translate-y-1.5 sm:w-[270px] lg:w-auto"
            >
              <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-white/15" aria-hidden="true" />
              <div className="flex aspect-[9/17] flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-white/15 bg-[#0A0F17] p-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#111720] text-[#A1AAB5]">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <p className="mt-4 text-sm font-semibold text-white">{slot.label}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1AAB5]">
                  {slot.caption}
                </p>
                <span className="mt-5 rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 font-mono text-[9px] text-[#A1AAB5]/80">
                  {slot.expectedFile}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

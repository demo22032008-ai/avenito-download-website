"use client";

import React from "react";
import {
  CheckCircle2,
  Download,
  FolderOpen,
  ShieldAlert,
  Smartphone,
} from "lucide-react";

const INSTALL_STEPS = [
  {
    step: "01",
    title: "Download the APK",
    description:
      "Tap the Download APK button above to fetch the latest HTTPS-verified release directly to your Android device.",
    icon: Download,
  },
  {
    step: "02",
    title: "Open the downloaded file",
    description:
      "Once finished, tap the download notification or open your Files / Downloads app and select the Avenito APK file.",
    icon: FolderOpen,
  },
  {
    step: "03",
    title: "Follow Android's instructions",
    description:
      "If prompted, allow your browser or file manager to install apps from unknown sources, then tap Install.",
    icon: ShieldAlert,
  },
  {
    step: "04",
    title: "Open Avenito",
    description:
      "Launch Avenito from your app drawer, sign in or start offline, and enjoy your connected learning space.",
    icon: Smartphone,
  },
];

export function InstallationGuide() {
  return (
    <section id="install" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#E4FD97] uppercase">
            Quick Setup
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Install Avenito in under a minute.
          </h2>
          <p className="mt-3 text-sm text-[#A1AAB5] sm:text-base">
            Android protects your device by requesting permission before installing APKs
            outside the Play Store. You can revoke that permission right after installing.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {INSTALL_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="av-glass av-glass-hover relative flex flex-col rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#21F1A8]/25 bg-[#21F1A8]/10 text-[#21F1A8]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#A1AAB5]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1AAB5]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-[#111720]/70 p-4 text-xs text-[#A1AAB5] sm:items-center">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#21F1A8] sm:mt-0" />
          <p>
            <strong className="text-white">Android-side verification preserved:</strong>{" "}
            This website is a distribution interface only. Before updating in-app, Avenito
            verifies the ECDSA P-256 manifest signature, SHA-256 checksum, and signing certificate.
          </p>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "How do I download Avenito?",
    answer:
      "Scroll to the Download Avenito APK section on this page and tap Download APK. The link is fetched live from the official HTTPS release manifest.",
  },
  {
    question: "How do I install the APK?",
    answer:
      "After the download finishes, open the file from your browser downloads or file manager. If Android asks, allow installation from that app, then confirm by tapping Install.",
  },
  {
    question: "How do I check my application version?",
    answer:
      "You can check the installed version inside Android Settings → Apps → Avenito, or inside the app's profile/update section.",
  },
  {
    question: "How do I update Avenito?",
    answer:
      "Avenito checks the signed release manifest for newer builds and guides you through updating. You can also download the latest APK from this page and install it over your existing version to keep your data intact.",
  },
  {
    question: "Is the APK checksum available?",
    answer:
      "Yes. Every published release displays its server-computed SHA-256 checksum directly inside the Latest Release card with a one-click copy button so you can verify file integrity.",
  },
  {
    question: "Why does Android display an installation warning?",
    answer:
      "Android always shows a standard prompt when installing APK files downloaded directly from a web browser instead of the Google Play Store. Always make sure you download Avenito from this official HTTPS portal.",
  },
  {
    question: "How do I download an older release?",
    answer:
      "Visit the Previous Releases section above to see every archived immutable APK build currently stored in Vercel Blob and download any compatible version.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-mono text-xs tracking-[0.2em] text-[#21F1A8] uppercase">
            Support &amp; FAQ
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#A1AAB5]">
            Common questions about downloading, verifying, and updating Avenito for Android.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className={`av-glass overflow-hidden rounded-2xl transition ${
                  isOpen ? "border-[#21F1A8]/25" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-medium text-white sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#A1AAB5] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#21F1A8]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/8 px-5 pt-4 pb-5 text-sm leading-relaxed text-[#A1AAB5] sm:px-6">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

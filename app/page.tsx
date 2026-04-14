"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";

const MasterDataStep = dynamic(() => import("./components/steps/MasterDataStep"), { ssr: false });
const JobDescriptionStep = dynamic(() => import("./components/steps/JobDescriptionStep"), { ssr: false });
const DiffStep = dynamic(() => import("./components/steps/DiffStep"), { ssr: false });
const EditStep = dynamic(() => import("./components/steps/EditStep"), { ssr: false });
const STEPS = ["Master Data", "Job Description", "Diff", "Edit"];
const SLUGS = ["master-data", "job-description", "diff", "edit"];

function slugToStep(slug: string) {
  const i = SLUGS.indexOf(slug);
  return i >= 0 ? i : 0;
}

export default function Page() {
  const [step, setStep] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);

  // Sync hash → step on mount and browser back/forward
  useEffect(() => {
    setStep(slugToStep(window.location.hash.slice(1)));
    const handleHashChange = () => {
      const newStep = slugToStep(window.location.hash.slice(1));
      setStep(newStep);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Scroll to the correct page when step changes programmatically
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const targetLeft = step * el.clientWidth;
    if (Math.abs(el.scrollLeft - targetLeft) < 1) return;
    isProgrammaticScroll.current = true;
    el.scrollTo({ left: targetLeft, behavior: "smooth" });
  }, [step]);

  // Update step + hash when the user scrolls manually (on scrollend)
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScrollEnd = () => {
      isProgrammaticScroll.current = false;
      const newStep = Math.round(el.scrollLeft / el.clientWidth);
      window.location.hash = SLUGS[newStep];
      setStep(newStep);
    };

    el.addEventListener("scrollend", handleScrollEnd);
    return () => el.removeEventListener("scrollend", handleScrollEnd);
  }, []);

  const goToStep = useCallback((i: number) => {
    window.location.hash = SLUGS[i];
    setStep(i);
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-6 py-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
            Resume Optimizer
          </p>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">
            {STEPS[step]}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Step pills */}
          <div className="flex items-center gap-2">
            {STEPS.map((label, i) => (
              <button
                key={i}
                onClick={() => goToStep(i)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  i === step
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-400 hover:text-zinc-700"
                }`}
              >
                {i + 1}. {label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Step content — horizontal scroll with snap */}
      <div
        ref={scrollRef}
        className="steps-scroll flex flex-1 snap-x snap-mandatory overflow-x-auto"
      >
        {STEPS.map((_, i) => (
          <div
            key={i}
            className="flex h-full min-w-full snap-start flex-col overflow-y-auto"
          >
            {i === 0 && <MasterDataStep />}
            {i === 1 && <JobDescriptionStep />}
            {i === 2 && <DiffStep />}
            {i === 3 && <EditStep />}
          </div>
        ))}
      </div>
    </div>
  );
}

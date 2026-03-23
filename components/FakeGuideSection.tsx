"use client";

import { useState } from "react";
import { RISK_COLORS } from "@/lib/constants";

interface Props {
  riskLevel: string | null;
  tips: string[];
  knownCounterfeits: string | null;
}

export function FakeGuideSection({
  riskLevel,
  tips,
  knownCounterfeits,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  if (!riskLevel || tips.length === 0) return null;

  const rc = RISK_COLORS[riskLevel] ?? RISK_COLORS.Low;

  return (
    <div className="bg-pdx-card border border-pdx-border rounded-card overflow-hidden mb-5">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center justify-between bg-transparent border-none cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
            style={{ background: rc.bg }}
          >
            🛡
          </div>
          <div className="text-left">
            <div className="font-serif text-[15px] font-bold text-pdx-text">
              How to Spot a Fake
            </div>
            <div className="text-xs text-pdx-text-lt mt-0.5">
              Authentication & counterfeit guide
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <span
            className="px-2.5 py-0.5 rounded text-[11px] font-extrabold tracking-wide uppercase"
            style={{ color: rc.color, background: rc.bg }}
          >
            {riskLevel} Risk
          </span>
          <span
            className="text-lg text-pdx-text-lt transition-transform duration-200"
            style={{
              transform: expanded ? "rotate(180deg)" : "rotate(0)",
            }}
          >
            ⌄
          </span>
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-pdx-border-light">
          <div className="pt-4">
            <div className="text-[13px] font-bold text-pdx-text mb-3">
              What to Check
            </div>
            <div className="flex flex-col gap-3">
              {tips.map((tip, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div
                    className="w-[22px] h-[22px] rounded-md flex-shrink-0 flex items-center justify-center text-[11px] font-extrabold mt-0.5"
                    style={{
                      color: "#4A7FBA",
                      background: "#EDF4FB",
                    }}
                  >
                    {i + 1}
                  </div>
                  <p className="text-[13px] text-pdx-text-md leading-relaxed m-0">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {knownCounterfeits && (
            <div
              className="mt-4 px-3.5 py-3 rounded-lg border"
              style={{
                background: rc.bg,
                borderColor: `${rc.color}18`,
              }}
            >
              <div
                className="text-xs font-bold mb-1"
                style={{ color: rc.color }}
              >
                Known Counterfeits
              </div>
              <p className="text-[13px] text-pdx-text-md leading-relaxed m-0">
                {knownCounterfeits}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

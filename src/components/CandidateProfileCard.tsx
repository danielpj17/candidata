"use client"

import { MapPin, ShieldCheck, BadgeCheck, Sparkles } from "lucide-react"
import type { CandidateMatch } from "@/lib/types"

type Props = {
  candidate: CandidateMatch
  rank: number
  totalIssues: number
}

const RING_RADIUS = 48
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

function ringColor(pct: number) {
  if (pct >= 80) return "#10b981"
  if (pct >= 60) return "#f59e0b"
  if (pct >= 40) return "#f97316"
  return "#f43f5e"
}

function partyStyles(party: string) {
  if (party === "Democrat")
    return "bg-blue-50 text-blue-700 border-blue-200"
  if (party === "Republican")
    return "bg-red-50 text-red-700 border-red-200"
  return "bg-violet-50 text-violet-700 border-violet-200"
}

function alignmentBarColor(agreement: number) {
  if (agreement >= 0.85) return "bg-emerald-400"
  if (agreement >= 0.65) return "bg-amber-400"
  return "bg-orange-400"
}

export default function CandidateProfileCard({ candidate, rank, totalIssues }: Props) {
  const dashFill = (candidate.matchPercent / 100) * CIRCUMFERENCE
  const color = ringColor(candidate.matchPercent)
  const verifiedPct = Math.round(candidate.averageConfidence * 100)
  const inferredPct = 100 - verifiedPct

  return (
    <div className="bg-white rounded-3xl shadow-lg shadow-stone-100 border border-stone-100 overflow-hidden">

      <div className="p-6 pb-0">
        <div className="flex items-start gap-5">

          <div className="shrink-0 flex flex-col items-center gap-1">
            <svg width="96" height="96" viewBox="0 0 120 120" aria-label={`${candidate.matchPercent}% match`}>
              <circle
                cx="60" cy="60" r={RING_RADIUS}
                fill="none"
                stroke="#f5f5f4"
                strokeWidth="10"
              />
              <circle
                cx="60" cy="60" r={RING_RADIUS}
                fill="none"
                stroke={color}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${dashFill} ${CIRCUMFERENCE}`}
                transform="rotate(-90 60 60)"
              />
              <text
                x="60" y="54"
                textAnchor="middle"
                style={{ fontSize: 24, fontWeight: 700, fill: color }}
              >
                {candidate.matchPercent}%
              </text>
              <text
                x="60" y="71"
                textAnchor="middle"
                style={{ fontSize: 11, fill: "#a8a29e", letterSpacing: 1 }}
              >
                MATCH
              </text>
            </svg>
            <span className="text-xs font-bold text-stone-400">#{rank}</span>
          </div>

          <div className="flex-1 min-w-0 pt-1">
            <h3 className="font-bold text-stone-900 text-lg leading-tight mb-2">
              {candidate.name}
            </h3>

            <div className="flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${partyStyles(candidate.party)}`}
              >
                <ShieldCheck size={11} />
                {candidate.party}
              </span>

              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <MapPin size={11} />
                {candidate.office}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pt-5 pb-5 space-y-5">

        {candidate.topAlignments.length > 0 && (
          <div>
            <p className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">
              Top Alignment
            </p>
            <div className="space-y-2.5">
              {candidate.topAlignments.map((alignment) => (
                <div key={alignment.issueName}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-stone-700 truncate pr-2">
                      {alignment.issueName}
                    </span>
                    <span className="text-xs font-bold text-stone-500 shrink-0">
                      {Math.round(alignment.agreement * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${alignmentBarColor(alignment.agreement)}`}
                      style={{ width: `${alignment.agreement * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">
              Data Confidence
            </p>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-teal-600 font-semibold">
                <BadgeCheck size={11} />
                {verifiedPct}% verified
              </span>
              <span className="flex items-center gap-1 text-amber-500 font-semibold">
                <Sparkles size={11} />
                {inferredPct}% inferred
              </span>
            </div>
          </div>
          <div className="h-2 bg-stone-100 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-teal-400 transition-all"
              style={{ width: `${verifiedPct}%` }}
            />
            <div
              className="h-full bg-amber-200"
              style={{ width: `${inferredPct}%` }}
            />
          </div>
          <p className="text-xs text-stone-400 mt-1.5">
            Based on {candidate.issuesCompared} of {totalIssues} issues rated
          </p>
        </div>

        <p className="text-sm text-stone-500 leading-relaxed border-t border-stone-100 pt-4">
          {candidate.bio}
        </p>
      </div>
    </div>
  )
}

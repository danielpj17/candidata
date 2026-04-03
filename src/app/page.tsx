"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import type { Issue, UserIssue } from "@/lib/types"

const STORAGE_KEY = "candidata_survey_v1"

const AGREE_LABELS: Record<number, string> = {
  1: "Strongly Disagree",
  2: "Disagree",
  3: "Neutral",
  4: "Agree",
  5: "Strongly Agree",
}

const AGREE_COLORS: Record<number, string> = {
  1: "text-rose-500",
  2: "text-orange-400",
  3: "text-stone-400",
  4: "text-teal-500",
  5: "text-emerald-500",
}

const WEIGHT_OPTIONS = [
  { value: 1, label: "Low", sub: "not a priority" },
  { value: 2, label: "Medium", sub: "matters to me" },
  { value: 3, label: "High", sub: "top priority" },
]

type SavedState = {
  step: number
  ratings: Record<number, UserIssue>
}

function loadSaved(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedState) : null
  } catch {
    return null
  }
}

function save(state: SavedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable */
  }
}

function clearSaved() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* storage unavailable */
  }
}

export default function SurveyPage() {
  const router = useRouter()
  const [issues, setIssues] = useState<Issue[]>([])
  const [ratings, setRatings] = useState<Record<number, UserIssue>>({})
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(true)
  const [animating, setAnimating] = useState(false)
  const [direction, setDirection] = useState<"forward" | "back">("forward")

  useEffect(() => {
    fetch("/api/issues")
      .then((r) => r.json())
      .then((data: Issue[]) => {
        const defaults: Record<number, UserIssue> = {}
        for (const issue of data) {
          defaults[issue.id] = { issueId: issue.id, userScore: 3, weight: 2 }
        }

        const saved = loadSaved()
        if (saved && Object.keys(saved.ratings).length === data.length) {
          setRatings(saved.ratings)
          setStep(Math.min(saved.step, data.length - 1))
        } else {
          setRatings(defaults)
        }

        setIssues(data)
        setLoading(false)
      })
  }, [])

  const currentIssue = issues[step]
  const currentRating = currentIssue ? ratings[currentIssue.id] : null
  const isLast = step === issues.length - 1

  const updateRating = useCallback(
    (patch: Partial<UserIssue>) => {
      if (!currentIssue) return
      setRatings((prev) => {
        const next = {
          ...prev,
          [currentIssue.id]: { ...prev[currentIssue.id], ...patch },
        }
        save({ step, ratings: next })
        return next
      })
    },
    [currentIssue, step]
  )

  const transition = (nextStep: number, dir: "forward" | "back") => {
    setDirection(dir)
    setAnimating(true)
    setTimeout(() => {
      setStep(nextStep)
      save({ step: nextStep, ratings })
      setAnimating(false)
    }, 180)
  }

  const goBack = () => {
    if (step > 0) transition(step - 1, "back")
  }

  const goNext = () => {
    if (isLast) {
      const answers = Object.values(ratings)
      clearSaved()
      router.push(`/results?answers=${btoa(JSON.stringify(answers))}`)
    } else {
      transition(step + 1, "forward")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center">
        <div className="space-y-3 w-full max-w-md px-4">
          <div className="h-6 bg-amber-100 rounded-full w-2/3 animate-pulse" />
          <div className="h-48 bg-white rounded-2xl shadow-sm animate-pulse" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col">
      <header className="px-4 pt-6 pb-2 max-w-lg mx-auto w-full">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-stone-800 flex items-center justify-center">
              <span className="text-amber-300 text-xs font-black">C</span>
            </div>
            <span className="font-bold text-stone-800 tracking-tight">Candidata</span>
          </div>
          <span className="text-xs text-stone-400 font-medium">
            {step + 1} of {issues.length}
          </span>
        </div>

        <div className="flex gap-1.5">
          {issues.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i <= step ? "bg-amber-400" : "bg-stone-200"
              }`}
            />
          ))}
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center px-4 py-6 max-w-lg mx-auto w-full">
        <div
          className={`transition-all duration-180 ${
            animating
              ? direction === "forward"
                ? "opacity-0 translate-x-4"
                : "opacity-0 -translate-x-4"
              : "opacity-100 translate-x-0"
          }`}
        >
          {currentIssue && currentRating && (
            <div className="bg-white rounded-3xl shadow-md shadow-amber-100 p-7">
              <div className="mb-7">
                <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-2">
                  Issue {step + 1}
                </p>
                <h2 className="text-xl font-bold text-stone-800 leading-snug">
                  {currentIssue.name}
                </h2>
                <p className="text-sm text-stone-500 mt-2 leading-relaxed">
                  {currentIssue.description}
                </p>
              </div>

              <div className="mb-7">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-stone-700">
                    How much do you agree?
                  </span>
                  <span
                    className={`text-sm font-bold transition-colors ${AGREE_COLORS[currentRating.userScore]}`}
                  >
                    {AGREE_LABELS[currentRating.userScore]}
                  </span>
                </div>

                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={currentRating.userScore}
                  onChange={(e) => updateRating({ userScore: Number(e.target.value) })}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-amber-500"
                />

                <div className="flex justify-between mt-2">
                  <span className="text-xs text-stone-400">Strongly Disagree</span>
                  <span className="text-xs text-stone-400">Strongly Agree</span>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-stone-700 mb-3">
                  How much do you care?
                </p>
                <div className="flex gap-2">
                  {WEIGHT_OPTIONS.map((opt) => {
                    const active = currentRating.weight === opt.value
                    return (
                      <button
                        key={opt.value}
                        onClick={() => updateRating({ weight: opt.value })}
                        className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                          active
                            ? "bg-stone-800 text-amber-300 border-stone-800 shadow-sm"
                            : "bg-stone-50 text-stone-500 border-stone-200 hover:border-stone-400 hover:text-stone-700"
                        }`}
                      >
                        {opt.label}
                        <span
                          className={`block text-xs font-normal mt-0.5 ${
                            active ? "text-amber-200" : "text-stone-400"
                          }`}
                        >
                          {opt.sub}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="px-4 pb-8 pt-2 max-w-lg mx-auto w-full">
        <div className="flex gap-3">
          <button
            onClick={goBack}
            disabled={step === 0}
            className="px-5 py-3 rounded-xl border border-stone-200 text-stone-500 text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:border-stone-400 hover:text-stone-700 transition-all"
          >
            ← Back
          </button>

          <button
            onClick={goNext}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all shadow-sm ${
              isLast
                ? "bg-stone-800 text-amber-300 hover:bg-stone-900 shadow-stone-200"
                : "bg-amber-400 text-stone-800 hover:bg-amber-500 shadow-amber-100"
            }`}
          >
            {isLast ? "See Results →" : "Next →"}
          </button>
        </div>
      </footer>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import type { CandidateMatch, UserIssue } from "@/lib/types"
import CandidateProfileCard from "@/components/CandidateProfileCard"

export default function ResultsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [matches, setMatches] = useState<CandidateMatch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [totalIssues, setTotalIssues] = useState(0)

  useEffect(() => {
    const encoded = searchParams.get("answers")
    if (!encoded) {
      router.replace("/")
      return
    }

    let userIssues: UserIssue[]
    try {
      userIssues = JSON.parse(atob(encoded))
      setTotalIssues(userIssues.length)
    } catch {
      router.replace("/")
      return
    }

    fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userIssues }),
    })
      .then((r) => r.json())
      .then((data: CandidateMatch[]) => {
        setMatches(data)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [searchParams, router])

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-3xl border border-stone-100 p-6 shadow-lg shadow-stone-100 animate-pulse"
          >
            <div className="flex gap-5">
              <div className="w-24 h-24 rounded-full bg-stone-100 shrink-0" />
              <div className="flex-1 pt-2 space-y-3">
                <div className="h-5 bg-stone-100 rounded-full w-1/2" />
                <div className="h-3 bg-stone-100 rounded-full w-1/3" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <div className="h-2 bg-stone-100 rounded-full w-full" />
              <div className="h-2 bg-stone-100 rounded-full w-4/5" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-stone-500 mb-4">Something went wrong. Please try again.</p>
        <button
          onClick={() => router.push("/")}
          className="text-sm text-amber-600 font-semibold underline"
        >
          Back to quiz
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {matches.map((candidate, index) => (
        <CandidateProfileCard
          key={candidate.id}
          candidate={candidate}
          rank={index + 1}
          totalIssues={totalIssues}
        />
      ))}
    </div>
  )
}

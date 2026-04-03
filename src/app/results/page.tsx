import { Suspense } from "react"
import Link from "next/link"
import ResultsContent from "./ResultsContent"

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-amber-50">
      <header className="bg-amber-50 sticky top-0 z-10 border-b border-amber-100">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-stone-800 flex items-center justify-center">
              <span className="text-amber-300 text-xs font-black">C</span>
            </div>
            <span className="font-bold text-stone-800 tracking-tight">Candidata</span>
          </div>
          <Link
            href="/"
            className="text-sm text-stone-500 font-semibold hover:text-stone-800 transition-colors"
          >
            &larr; Retake quiz
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-stone-800">Your matches</h2>
          <p className="text-stone-500 mt-1 text-sm">
            Ranked by weighted alignment across your rated issues.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-slate-200 p-6 animate-pulse"
                >
                  <div className="h-5 bg-slate-200 rounded w-1/3 mb-3" />
                  <div className="h-3 bg-slate-100 rounded w-full mb-2" />
                  <div className="h-8 bg-slate-100 rounded-full w-full" />
                </div>
              ))}
            </div>
          }
        >
          <ResultsContent />
        </Suspense>
      </main>
    </div>
  )
}

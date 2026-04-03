import type { UserIssue, CandidatePosition } from "@/lib/types"

type MatchResult = {
  matchPercent: number
  issuesCompared: number
}

const SCORE_MIN = 1
const SCORE_MAX = 5
const MAX_DIFF = SCORE_MAX - SCORE_MIN

export function calculateMatchPercent(
  userIssues: UserIssue[],
  candidatePositions: CandidatePosition[]
): MatchResult {
  const candidateMap = new Map(
    candidatePositions.map((c) => [c.issueId, c.candidateScore])
  )

  const overlapping = userIssues.filter((u) => candidateMap.has(u.issueId))

  if (overlapping.length === 0) {
    return { matchPercent: 0, issuesCompared: 0 }
  }

  let weightedSquaredSum = 0
  let maxWeightedSquaredSum = 0

  for (const { issueId, userScore, weight } of overlapping) {
    const candidateScore = candidateMap.get(issueId)!
    const diff = userScore - candidateScore
    weightedSquaredSum += weight * diff ** 2
    maxWeightedSquaredSum += weight * MAX_DIFF ** 2
  }

  const distance = Math.sqrt(weightedSquaredSum)
  const maxDistance = Math.sqrt(maxWeightedSquaredSum)

  const matchPercent =
    maxDistance === 0 ? 100 : (1 - distance / maxDistance) * 100

  return {
    matchPercent: Math.round(matchPercent * 10) / 10,
    issuesCompared: overlapping.length,
  }
}

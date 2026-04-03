import { NextRequest, NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { calculateMatchPercent } from "@/lib/match"
import type { UserIssue, CandidateMatch, IssueAlignment } from "@/lib/types"

type CandidateRow = {
  id: number
  name: string
  office: string
  party: string
  bio: string
  issueId: number | null
  issueName: string | null
  candidateScore: number | null
  confidenceScore: number | null
}

type PositionEntry = {
  issueId: number
  issueName: string
  candidateScore: number
  confidenceScore: number
}

export async function POST(req: NextRequest) {
  const { userIssues } = (await req.json()) as { userIssues: UserIssue[] }

  const rows = (await sql`
    SELECT
      c.id,
      c.name,
      c.office,
      c.party,
      c.bio,
      cp.issue_id          AS "issueId",
      i.name               AS "issueName",
      cp.score             AS "candidateScore",
      cp.confidence_score  AS "confidenceScore"
    FROM candidates c
    LEFT JOIN candidate_positions cp ON cp.candidate_id = c.id
    LEFT JOIN issues i ON i.id = cp.issue_id
    ORDER BY c.id, cp.issue_id
  `) as CandidateRow[]

  const map = new Map<
    number,
    {
      id: number
      name: string
      office: string
      party: string
      bio: string
      positions: PositionEntry[]
    }
  >()

  for (const row of rows) {
    if (!map.has(row.id)) {
      map.set(row.id, {
        id: row.id,
        name: row.name,
        office: row.office,
        party: row.party,
        bio: row.bio,
        positions: [],
      })
    }
    if (row.issueId !== null && row.candidateScore !== null && row.issueName !== null) {
      map.get(row.id)!.positions.push({
        issueId: row.issueId,
        issueName: row.issueName,
        candidateScore: row.candidateScore,
        confidenceScore: row.confidenceScore ?? 1,
      })
    }
  }

  const userMap = new Map(userIssues.map((u) => [u.issueId, u]))

  const results: CandidateMatch[] = Array.from(map.values())
    .map((candidate) => {
      const { matchPercent, issuesCompared } = calculateMatchPercent(
        userIssues,
        candidate.positions
      )

      const overlapping = candidate.positions.filter((p) => userMap.has(p.issueId))

      const topAlignments: IssueAlignment[] = overlapping
        .map((p) => {
          const user = userMap.get(p.issueId)!
          return {
            issueName: p.issueName,
            userScore: user.userScore,
            candidateScore: p.candidateScore,
            agreement: Math.round((1 - Math.abs(user.userScore - p.candidateScore) / 4) * 100) / 100,
          }
        })
        .sort((a, b) => b.agreement - a.agreement)
        .slice(0, 3)

      const averageConfidence =
        overlapping.length > 0
          ? Math.round(
              (overlapping.reduce((sum, p) => sum + p.confidenceScore, 0) / overlapping.length) *
                100
            ) / 100
          : 0

      return {
        id: candidate.id,
        name: candidate.name,
        office: candidate.office,
        party: candidate.party,
        bio: candidate.bio,
        matchPercent,
        issuesCompared,
        topAlignments,
        averageConfidence,
      }
    })
    .sort((a, b) => b.matchPercent - a.matchPercent)

  return NextResponse.json(results)
}

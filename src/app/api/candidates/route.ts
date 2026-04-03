import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import type { Candidate } from "@/lib/types"

export async function GET() {
  const rows = await sql`
    SELECT
      c.id,
      c.name,
      c.office,
      c.party,
      c.bio,
      cp.issue_id   AS "issueId",
      cp.score      AS "candidateScore",
      cp.confidence_score AS "confidenceScore"
    FROM candidates c
    LEFT JOIN candidate_positions cp ON cp.candidate_id = c.id
    ORDER BY c.id, cp.issue_id
  `

  const map = new Map<number, Candidate>()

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
    if (row.issueId !== null) {
      map.get(row.id)!.positions.push({
        issueId: row.issueId,
        candidateScore: row.candidateScore,
        confidenceScore: row.confidenceScore,
      })
    }
  }

  return NextResponse.json(Array.from(map.values()))
}

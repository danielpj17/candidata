import { NextResponse } from "next/server"
import { sql } from "@/lib/db"

export async function GET() {
  const rows = await sql`
    SELECT id, name, description
    FROM issues
    ORDER BY id
  `
  return NextResponse.json(rows)
}

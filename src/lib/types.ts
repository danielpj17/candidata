export type Issue = {
  id: number
  name: string
  description: string
}

export type CandidatePosition = {
  issueId: number
  candidateScore: number
  confidenceScore: number
}

export type Candidate = {
  id: number
  name: string
  office: string
  party: string
  bio: string
  positions: CandidatePosition[]
}

export type UserIssue = {
  issueId: number
  userScore: number
  weight: number
}

export type IssueAlignment = {
  issueName: string
  userScore: number
  candidateScore: number
  agreement: number
}

export type CandidateMatch = {
  id: number
  name: string
  office: string
  party: string
  bio: string
  matchPercent: number
  issuesCompared: number
  topAlignments: IssueAlignment[]
  averageConfidence: number
}

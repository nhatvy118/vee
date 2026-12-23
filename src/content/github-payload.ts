// The shape /api/github returns. Shared by the Vercel function (api/github.ts) and the site;
// kept free of imports so the function bundles nothing from the browser code.

export type GithubPayload = {
  login: string
  since: number
  publicRepos: number
  calendar: { total: number; days: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[] }
  totals: { commits: number; pullRequests: number; reviews: number; issues: number; repositories: number; private: number }
  years: { year: number; total: number }[]
  topRepos: { name: string; url: string; language: string; color: string; commits: number }[]
  languages: { name: string; color: string; commits: number }[]
}

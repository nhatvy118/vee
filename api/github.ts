import type { GithubPayload, Repo } from '../src/content/github-payload.ts'

// GET /api/github: the owner's GitHub numbers for the Coding page, read from the GitHub GraphQL API
// with GITHUB_TOKEN (a fine-grained token with public read-only access, set in Vercel's
// environment variables). The token never reaches the browser; Vercel's CDN caches the answer.

const login = 'nhatvy118'

type Lang = { name: string; color: string | null } | null
type RepoNode = {
  name: string
  description: string | null
  url: string
  homepageUrl: string | null
  stargazerCount: number
  primaryLanguage: Lang
}
type Level = 'NONE' | 'FIRST_QUARTILE' | 'SECOND_QUARTILE' | 'THIRD_QUARTILE' | 'FOURTH_QUARTILE'
type User = {
  createdAt: string
  repositories: { totalCount: number }
  pinnedItems: { nodes: RepoNode[] }
  contributionsCollection: {
    totalCommitContributions: number
    totalPullRequestContributions: number
    totalPullRequestReviewContributions: number
    totalIssueContributions: number
    totalRepositoryContributions: number
    restrictedContributionsCount: number
    contributionCalendar: {
      totalContributions: number
      weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: Level }[] }[]
    }
    commitContributionsByRepository: {
      repository: { name: string; url: string; isPrivate: boolean; primaryLanguage: Lang }
      contributions: { totalCount: number }
    }[]
  }
} & Record<
  `y${number}`,
  {
    contributionCalendar: { totalContributions: number }
    commitContributionsByRepository: { repository: { isPrivate: boolean; primaryLanguage: Lang }; contributions: { totalCount: number } }[]
  }
>

const repoFields = 'name description url homepageUrl stargazerCount primaryLanguage { name color }'

// One aliased contributionsCollection per calendar year, because one collection spans at most a year.
export function buildQuery(years: number[]): string {
  const perYear = years
    .map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
      contributionCalendar { totalContributions }
      commitContributionsByRepository(maxRepositories: 100) { repository { isPrivate primaryLanguage { name color } } contributions { totalCount } }
    }`)
    .join('\n    ')
  return `query($login: String!) {
  user(login: $login) {
    createdAt
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) { totalCount }
    pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { ${repoFields} } } }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
      totalIssueContributions
      totalRepositoryContributions
      restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
      commitContributionsByRepository(maxRepositories: 10) {
        repository { name url isPrivate primaryLanguage { name color } }
        contributions { totalCount }
      }
    }
    ${perYear}
  }
}`
}

const levels: Record<Level, 0 | 1 | 2 | 3 | 4> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

const toRepo = (r: RepoNode): Repo => ({
  name: r.name,
  description: r.description ?? '',
  url: r.url,
  homepage: r.homepageUrl ?? '',
  stars: r.stargazerCount,
  language: r.primaryLanguage?.name ?? '',
  color: r.primaryLanguage?.color ?? '',
})

export function toPayload(user: User, years: number[]): GithubPayload {
  const c = user.contributionsCollection

  // Commits per language over every year, each repository counted under its main language, so
  // repositories I contribute to but do not own count too.
  const commits = new Map<string, { color: string; commits: number }>()
  for (const year of years)
    for (const { repository, contributions } of user[`y${year}`].commitContributionsByRepository) {
      const lang = repository.primaryLanguage
      if (repository.isPrivate || !lang) continue
      const entry = commits.get(lang.name) ?? { color: lang.color ?? '', commits: 0 }
      entry.commits += contributions.totalCount
      commits.set(lang.name, entry)
    }

  return {
    login,
    since: new Date(user.createdAt).getUTCFullYear(),
    publicRepos: user.repositories.totalCount,
    calendar: {
      total: c.contributionCalendar.totalContributions,
      days: c.contributionCalendar.weeks.flatMap((w) =>
        w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: levels[d.contributionLevel] })),
      ),
    },
    totals: {
      commits: c.totalCommitContributions,
      pullRequests: c.totalPullRequestContributions,
      reviews: c.totalPullRequestReviewContributions,
      issues: c.totalIssueContributions,
      repositories: c.totalRepositoryContributions,
      private: c.restrictedContributionsCount,
    },
    years: years.map((year) => ({ year, total: user[`y${year}`].contributionCalendar.totalContributions })),
    // Private repositories are counted in the totals but never named.
    topRepos: c.commitContributionsByRepository
      .filter((r) => !r.repository.isPrivate)
      .slice(0, 5)
      .map((r) => ({
        name: r.repository.name,
        url: r.repository.url,
        language: r.repository.primaryLanguage?.name ?? '',
        color: r.repository.primaryLanguage?.color ?? '',
        commits: r.contributions.totalCount,
      })),
    pinned: user.pinnedItems.nodes.map(toRepo),
    languages: [...commits].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.commits - a.commits),
  }
}

// The account was created in 2020; every year since then gets a total.
const firstYear = 2020

export async function GET(): Promise<Response> {
  const token = process.env.GITHUB_TOKEN
  if (!token) return Response.json({ error: 'GITHUB_TOKEN is not set' }, { status: 500 })

  const now = new Date().getUTCFullYear()
  const years = Array.from({ length: now - firstYear + 1 }, (_, i) => firstYear + i)
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'vee-site' },
    body: JSON.stringify({ query: buildQuery(years), variables: { login } }),
  })
  const body = (await res.json()) as { data?: { user: User | null }; errors?: { message: string }[] }
  if (!res.ok || body.errors || !body.data?.user) {
    console.error('GitHub GraphQL failed', res.status, body.errors?.map((e) => e.message))
    return Response.json({ error: 'GitHub request failed' }, { status: 502 })
  }

  return Response.json(toPayload(body.data.user, years), {
    // Fresh for an hour at the edge, then served stale for a day while it refreshes in the background.
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}

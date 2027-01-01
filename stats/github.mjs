// stats/github.mjs
// CHANGED: reads the public activity of the account from the GitHub API
import { TIME_ZONE } from "./theme.mjs"

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
}

const CALENDAR = `contributionCalendar {
  totalContributions
  weeks { contributionDays { date contributionCount contributionLevel weekday } }
}`

const request = async (query, variables) => {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
    body: JSON.stringify({ query, variables }),
  })
  const { data, errors, message } = await response.json()
  if (!data || errors) {
    throw new Error(`GitHub API: ${JSON.stringify(errors ?? message)}`)
  }
  return data
}

const sum = (values) => values.reduce((total, value) => total + value, 0)

const getDays = ({ contributionCalendar }) =>
  contributionCalendar.weeks.flatMap(({ contributionDays }) => contributionDays)

// Adds up the values of every name, largest first
const rank = (entries) => {
  const totals = entries.reduce(
    (map, [name, value]) => map.set(name, (map.get(name) ?? 0) + value),
    new Map(),
  )
  return [...totals]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

const getRepositories = async (login, after = null) => {
  const { user } = await request(
    `query ($login: String!, $after: String) {
      user(login: $login) {
        repositories(first: 100, after: $after, ownerAffiliations: OWNER, privacy: PUBLIC) {
          pageInfo { hasNextPage endCursor }
          nodes { isFork stargazerCount primaryLanguage { name } }
        }
      }
    }`,
    { login, after },
  )
  const { nodes, pageInfo } = user.repositories
  return pageInfo.hasNextPage
    ? [...nodes, ...(await getRepositories(login, pageInfo.endCursor))]
    : nodes
}

const getYears = async (login, createdAt, now) => {
  const first = new Date(createdAt).getUTCFullYear()
  const count = now.getUTCFullYear() - first + 1
  const fields = Array.from({ length: count }, (_, index) => {
    const year = first + index
    const end = new Date(`${year}-12-31T23:59:59Z`)
    const to = new Date(Math.min(end, now)).toISOString()
    return `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${to}") {
      totalCommitContributions
      ${CALENDAR}
    }`
  })
  const { user } = await request(
    `query ($login: String!) { user(login: $login) { ${fields.join("\n")} } }`,
    { login },
  )
  return Object.values(user)
}

const getCommitDates = async (repository, author, since, after = null) => {
  const { node } = await request(
    `query ($id: ID!, $author: ID!, $since: GitTimestamp!, $after: String) {
      node(id: $id) {
        ... on Repository {
          defaultBranchRef {
            target {
              ... on Commit {
                history(first: 100, after: $after, since: $since, author: { id: $author }) {
                  pageInfo { hasNextPage endCursor }
                  nodes { authoredDate }
                }
              }
            }
          }
        }
      }
    }`,
    { id: repository, author, since, after },
  )
  const history = node?.defaultBranchRef?.target?.history
  if (!history) return []
  const dates = history.nodes.map(({ authoredDate }) => authoredDate)
  return history.pageInfo.hasNextPage
    ? [
        ...dates,
        ...(await getCommitDates(
          repository,
          author,
          since,
          history.pageInfo.endCursor,
        )),
      ]
    : dates
}

// A day without activity only ends the current streak once the day is over
export const getStreaks = (days) => {
  const runs = days.reduce(
    ({ run, longest }, { count }) => {
      const next = count > 0 ? run + 1 : 0
      return { run: next, longest: Math.max(longest, next) }
    },
    { run: 0, longest: 0 },
  )
  const closed = days.at(-1)?.count ? days : days.slice(0, -1)
  const lastGap = closed.findLastIndex(({ count }) => count === 0)
  return { current: closed.length - 1 - lastGap, longest: runs.longest }
}

const getHours = (dates) => {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    hourCycle: "h23",
  })
  const hours = dates.map((date) => Number(format.format(new Date(date))))
  return Array.from(
    { length: 24 },
    (_, hour) => hours.filter((value) => value === hour).length,
  )
}

export const getActivity = async (login, now) => {
  const { user } = await request(
    `query ($login: String!) {
      user(login: $login) {
        id
        createdAt
        pullRequests { totalCount }
        issues { totalCount }
        contributionsCollection {
          ${CALENDAR}
          commitContributionsByRepository(maxRepositories: 100) {
            contributions { totalCount }
            repository { id primaryLanguage { name } }
          }
        }
      }
    }`,
    { login },
  )
  const lastYear = user.contributionsCollection
  const active = lastYear.commitContributionsByRepository
  const since = new Date(now)
  since.setUTCFullYear(since.getUTCFullYear() - 1)

  const [repositories, years, commitDates] = await Promise.all([
    getRepositories(login),
    getYears(login, user.createdAt, now),
    Promise.all(
      active.map(({ repository }) =>
        getCommitDates(repository.id, user.id, since.toISOString()),
      ),
    ),
  ])

  const allDays = years
    .flatMap(getDays)
    .map(({ date, contributionCount }) => ({ date, count: contributionCount }))

  return {
    days: lastYear.contributionCalendar.weeks.flatMap((week, column) =>
      week.contributionDays.map((day) => ({
        column,
        row: day.weekday,
        date: day.date,
        level: LEVELS[day.contributionLevel],
      })),
    ),
    lastYear: lastYear.contributionCalendar.totalContributions,
    allTime: sum(allDays.map(({ count }) => count)),
    streak: getStreaks(allDays),
    commits: sum(years.map((year) => year.totalCommitContributions)),
    pullRequests: user.pullRequests.totalCount,
    issues: user.issues.totalCount,
    stars: sum(repositories.map(({ stargazerCount }) => stargazerCount)),
    languagesByRepository: rank(
      repositories
        .filter(({ isFork, primaryLanguage }) => !isFork && primaryLanguage)
        .map(({ primaryLanguage }) => [primaryLanguage.name, 1]),
    ),
    languagesByCommit: rank(
      active
        .filter(({ repository }) => repository.primaryLanguage)
        .map(({ repository, contributions }) => [
          repository.primaryLanguage.name,
          contributions.totalCount,
        ]),
    ),
    hours: getHours(commitDates.flat()),
  }
}

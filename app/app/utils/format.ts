/** "2026-11-28" -> "November 28, 2026" (parsed as a calendar date, not shifted by time zone). */
export function formatDate(date: string | null | undefined): string {
  if (!date) return ''
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return date
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** Splits plain-text content into paragraphs (separated by blank lines). */
export function paragraphs(content: string | null | undefined): string[] {
  return (content ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

/** First paragraph, cut on a word boundary to at most `max` characters. */
export function excerpt(content: string | null | undefined, max = 180): string {
  const first = paragraphs(content)[0] ?? ''
  if (first.length <= max) return first
  const cut = first.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max).trimEnd()}…`
}

/** Estimated reading time, at 220 words per minute (at least 1 minute). */
export function readingTime(content: string | null | undefined): string {
  const words = (content ?? '').trim().split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.round(words / 220))} min read`
}

/** Today as YYYY-MM-DD in the visitor's time zone. */
export function todayIso(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

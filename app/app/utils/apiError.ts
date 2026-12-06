import type { ApiErrorBody } from '~/types/api'

interface FetchLikeError {
  statusCode?: number
  status?: number
  data?: Partial<ApiErrorBody> | unknown
}

/** HTTP status of a failed $fetch / useAsyncData call (0 when the API was unreachable). */
export function errorStatus(error: unknown): number {
  const e = error as FetchLikeError | null
  return e?.statusCode ?? e?.status ?? 0
}

/** User-facing message for a failed API call. */
export function errorMessage(
  error: unknown,
  fallback = 'Something went wrong.',
): string {
  const body = (error as FetchLikeError | null)?.data as
    Partial<ApiErrorBody> | undefined
  if (body?.error?.message) return body.error.message
  // Network failure (status 0) or server error without a message (SSR reports 500)
  const status = errorStatus(error)
  if (status === 0 || status >= 500) {
    return 'The server cannot be reached right now. Please try again in a moment.'
  }
  return fallback
}

/** Field errors of a 400 response, as `{ title: 'Title is required', ... }`. */
export function fieldErrors(error: unknown): Record<string, string> {
  const body = (error as FetchLikeError | null)?.data as
    Partial<ApiErrorBody> | undefined
  const result: Record<string, string> = {}
  for (const detail of body?.error?.details ?? []) {
    if (detail.field && !result[detail.field])
      result[detail.field] = detail.message
  }
  return result
}

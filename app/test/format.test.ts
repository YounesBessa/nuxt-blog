import { describe, expect, it } from 'vitest'
import { errorMessage, errorStatus, fieldErrors } from '~/utils/apiError'
import { excerpt, formatDate, paragraphs, readingTime } from '~/utils/format'

describe('format utilities', () => {
  it('formats a calendar date without time zone shifts', () => {
    expect(formatDate('2026-01-01')).toBe('January 1, 2026')
    expect(formatDate('')).toBe('')
  })

  it('splits paragraphs on blank lines', () => {
    expect(paragraphs('One\nstill one\n\n  Two  \r\n\r\nThree')).toEqual([
      'One\nstill one',
      'Two',
      'Three',
    ])
  })

  it('builds an excerpt from the first paragraph, cut on a word', () => {
    expect(excerpt('Short intro.\n\nSecond paragraph')).toBe('Short intro.')
    expect(excerpt('alpha beta gamma delta', 12)).toBe('alpha beta…')
  })

  it('estimates the reading time', () => {
    expect(readingTime('a few words')).toBe('1 min read')
    expect(readingTime('word '.repeat(660))).toBe('3 min read')
  })
})

describe('API error helpers', () => {
  const badRequest = {
    statusCode: 400,
    data: {
      error: {
        message: 'Title is required',
        details: [
          { field: 'title', message: 'Title is required' },
          {
            field: 'content',
            message: 'Content must be at least 20 characters',
          },
        ],
      },
    },
  }

  it('reads the message and field details of an API error', () => {
    expect(errorStatus(badRequest)).toBe(400)
    expect(errorMessage(badRequest)).toBe('Title is required')
    expect(fieldErrors(badRequest)).toEqual({
      title: 'Title is required',
      content: 'Content must be at least 20 characters',
    })
  })

  it('explains network failures', () => {
    expect(errorStatus(new Error('fetch failed'))).toBe(0)
    expect(errorMessage(new Error('fetch failed'))).toMatch(/cannot be reached/)
    expect(errorMessage({ statusCode: 418, data: 'oops' }, 'Fallback')).toBe(
      'Fallback',
    )
  })
})

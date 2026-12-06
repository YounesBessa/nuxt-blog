import { z } from 'zod'
import { badRequest } from './errors.js'

export const credentialsSchema = z.object({
  username: z
    .string({ error: 'Username is required' })
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, digits, ".", "_" and "-"'),
  // bcrypt only uses the first 72 bytes of a password
  password: z
    .string({ error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
})

export const registerSchema = credentialsSchema.extend({
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name cannot be empty')
    .max(60, 'Display name must be at most 60 characters')
    .optional(),
})

// Login only checks that both fields are present: no hints about the password rules.
export const loginSchema = z.object({
  username: z.string({ error: 'Username is required' }).trim().min(1, 'Username is required'),
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(200),
})

export const articleSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be at most 200 characters'),
  content: z
    .string({ error: 'Content is required' })
    .trim()
    .min(20, 'Content must be at least 20 characters')
    .max(20000, 'Content must be at most 20,000 characters'),
  date: z.iso.date('Date must be a valid date (YYYY-MM-DD)').optional(),
})

export const idSchema = z.coerce
  .number({ error: 'Invalid id' })
  .int('Invalid id')
  .positive('Invalid id')

/** Parses `value` with `schema`, or throws a 400 listing every invalid field. */
export function parse(schema, value) {
  const result = schema.safeParse(value ?? {})
  if (result.success) return result.data
  const details = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || null,
    message: issue.message,
  }))
  throw badRequest(details[0]?.message ?? 'Invalid request', details)
}

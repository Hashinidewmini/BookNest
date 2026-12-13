import { z } from 'zod';

/**
 * Validation rules for the auth forms. react-hook-form runs these through
 * `zodResolver` and shows each message under the matching field.
 *
 * `.trim().min(1, ...)` is the "required" check: an empty (or only spaces)
 * field fails it first, so the user sees "X is required" before any
 * min-length message.
 */

const MIN_USERNAME = 3;
const MIN_PASSWORD = 6;

const username = z
  .string()
  .trim()
  .min(1, 'Username is required')
  .min(MIN_USERNAME, `Username must be at least ${MIN_USERNAME} characters`);

/**
 * The password is NOT trimmed: spaces can be part of a real password, so
 * " my secret " is kept exactly as typed. A password of only spaces is
 * rejected as empty instead, using a check that doesn't change the value.
 */
const password = z
  .string()
  .min(1, 'Password is required')
  .refine(value => value.trim().length > 0, 'Password is required')
  .min(MIN_PASSWORD, `Password must be at least ${MIN_PASSWORD} characters`);

export const loginSchema = z.object({ username, password });

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    username,
    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .pipe(z.email('Enter a valid email address')),
    password,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  // A check across two fields. `path` puts the error on "Confirm password".
  .refine(values => values.password === values.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

/** The form value types, worked out from the schemas (no need to write them twice). */
export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;

import { loginSchema, registerSchema } from '../src/features/auth/schemas';

/** Runs a schema and returns `{ fieldName: firstErrorMessage }`. */
function errorsOf(
  schema: typeof loginSchema | typeof registerSchema,
  input: unknown,
) {
  const result = schema.safeParse(input);
  if (result.success) {
    return {};
  }
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message; // keep the first message per field
  }
  return errors;
}

const validRegister = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  username: 'ada',
  email: 'ada@example.com',
  password: 'secret1',
  confirmPassword: 'secret1',
};

describe('loginSchema', () => {
  test('empty fields are required', () => {
    expect(errorsOf(loginSchema, { username: '', password: '' })).toEqual({
      username: 'Username is required',
      password: 'Password is required',
    });
  });

  test('spaces only still counts as empty', () => {
    expect(
      errorsOf(loginSchema, { username: '   ', password: 'secret1' }),
    ).toEqual({
      username: 'Username is required',
    });
  });

  test('too-short values show the min length', () => {
    expect(
      errorsOf(loginSchema, { username: 'ab', password: '12345' }),
    ).toEqual({
      username: 'Username must be at least 3 characters',
      password: 'Password must be at least 6 characters',
    });
  });

  test('valid input passes', () => {
    expect(
      errorsOf(loginSchema, { username: 'emilys', password: 'emilyspass' }),
    ).toEqual({});
  });
});

describe('registerSchema', () => {
  test('valid input passes', () => {
    expect(errorsOf(registerSchema, validRegister)).toEqual({});
  });

  test('every empty field is required', () => {
    expect(
      errorsOf(registerSchema, {
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      }),
    ).toEqual({
      firstName: 'First name is required',
      lastName: 'Last name is required',
      username: 'Username is required',
      email: 'Email is required',
      password: 'Password is required',
      confirmPassword: 'Please confirm your password',
    });
  });

  test('a bad email is rejected', () => {
    expect(
      errorsOf(registerSchema, { ...validRegister, email: 'ada@' }),
    ).toEqual({ email: 'Enter a valid email address' });
  });

  test('passwords must match', () => {
    expect(
      errorsOf(registerSchema, {
        ...validRegister,
        confirmPassword: 'different',
      }),
    ).toEqual({ confirmPassword: "Passwords don't match" });
  });
});

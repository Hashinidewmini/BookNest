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

  test('exactly the minimum length passes (3 and 6 characters)', () => {
    expect(
      errorsOf(loginSchema, { username: 'abc', password: '123456' }),
    ).toEqual({});
  });

  test.each(['      ', '          '])(
    'a password of only spaces (%j) is required',
    spaces => {
      expect(
        errorsOf(loginSchema, { username: 'emilys', password: spaces }),
      ).toEqual({ password: 'Password is required' });
    },
  );

  test('spaces inside a real password are kept exactly as typed', () => {
    const parsed = loginSchema.parse({
      username: 'emilys',
      password: ' my secret ',
    });
    expect(parsed.password).toBe(' my secret ');
  });

  test('spaces around the username are removed', () => {
    const parsed = loginSchema.parse({
      username: '  emilys  ',
      password: 'emilyspass',
    });
    expect(parsed.username).toBe('emilys');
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

  test('names with only spaces are still required', () => {
    expect(
      errorsOf(registerSchema, {
        ...validRegister,
        firstName: '   ',
        lastName: '   ',
      }),
    ).toEqual({
      firstName: 'First name is required',
      lastName: 'Last name is required',
    });
  });

  test('a too-short username shows the min length', () => {
    expect(
      errorsOf(registerSchema, { ...validRegister, username: 'ab' }),
    ).toEqual({ username: 'Username must be at least 3 characters' });
  });

  test('a too-short password shows the min length', () => {
    expect(
      errorsOf(registerSchema, {
        ...validRegister,
        password: '12345',
        confirmPassword: '12345',
      }),
    ).toEqual({ password: 'Password must be at least 6 characters' });
  });

  test('a password of only spaces is required on register too', () => {
    expect(
      errorsOf(registerSchema, {
        ...validRegister,
        password: '      ',
        confirmPassword: '      ',
      }),
    ).toEqual({ password: 'Password is required' });
  });

  test('an email of only spaces is "required", not "invalid"', () => {
    expect(
      errorsOf(registerSchema, { ...validRegister, email: '   ' }),
    ).toEqual({ email: 'Email is required' });
  });

  test.each(['ada', 'ada@', '@example.com', 'ada example.com'])(
    'a bad email (%s) is rejected',
    email => {
      expect(errorsOf(registerSchema, { ...validRegister, email })).toEqual({
        email: 'Enter a valid email address',
      });
    },
  );

  test('spaces around names and email are removed', () => {
    const parsed = registerSchema.parse({
      ...validRegister,
      firstName: '  Ada ',
      email: ' ada@example.com ',
    });
    expect(parsed.firstName).toBe('Ada');
    expect(parsed.email).toBe('ada@example.com');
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

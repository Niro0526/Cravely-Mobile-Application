import { describe, expect, it } from '@jest/globals';
import { loginSchema, registerSchema } from '../src/features/auth/validation';

describe('authentication validation', () => {
  it('accepts a valid login', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(true);
  });

  it('rejects a short password', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: '123' }).success).toBe(false);
  });

  it('requires a first and last name on registration', () => {
    expect(registerSchema.safeParse({ firstName: 'Jamie', lastName: '', username: 'jamie', password: 'secret1' }).success).toBe(false);
  });
});


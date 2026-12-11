import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(3, 'Enter your username'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'Enter your first name'),
  lastName: z.string().trim().min(2, 'Enter your last name'),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must be 32 characters or fewer')
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      'Use only letters, numbers, dots, underscores, or hyphens',
    ),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

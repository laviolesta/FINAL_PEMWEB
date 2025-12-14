const { z } = require('zod');

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .refine((val) => /[a-z]/.test(val), 'Password must contain a lowercase letter')
  .refine((val) => /[A-Z]/.test(val), 'Password must contain an uppercase letter')
  .refine((val) => /[0-9]/.test(val), 'Password must contain a number')
  .refine((val) => /[^A-Za-z0-9]/.test(val), 'Password must contain a symbol');

const registerBody = z.object({
  email: z.string().email('Invalid email'),
  name: z.string().min(2, 'Name is required').max(100),
  password: strongPassword,
});

const loginBody = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const refreshBody = z.object({
  refreshToken: z.string().min(1, 'refreshToken is required'),
});

module.exports = {
  registerBody,
  loginBody,
  refreshBody,
};

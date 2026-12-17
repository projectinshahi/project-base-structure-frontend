import { z } from 'zod';

/** Reusable field schemas. Rules mirror the backend so users see errors before submitting. */
export const emailSchema = z.email('Enter a valid email address').trim().toLowerCase().max(254);

/** Same policy as the backend (PASSWORD_MIN_LENGTH / PASSWORD_MAX_LENGTH): 8–128 characters. */
export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(128, 'Use at most 128 characters');

export const nameSchema = z
  .string()
  .trim()
  .min(1, 'Enter a name')
  .max(100, 'Use at most 100 characters');

export const requiredText = (label: string, max = 200) =>
  z.string().trim().min(1, `Enter ${label}`).max(max, `Use at most ${max.toString()} characters`);

/** International phone number in E.164 (the value PhoneInput produces). */
export const phoneSchema = z
  .string()
  .regex(/^\+[1-9]\d{7,14}$/, 'Enter a valid phone number, including the country code');

/** Six-digit one-time code (OtpInput). */
export const otpSchema = z.string().regex(/^\d{6}$/, 'Enter the 6-digit code');

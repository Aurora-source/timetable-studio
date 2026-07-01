import { z } from "zod";

export const emailPasswordLoginSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(1).max(256),
});

export const emailPasswordRegisterSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  fullName: z.string().trim().min(1).max(160),
  password: z.string().min(8).max(256),
});

export const googleLoginSchema = z.object({
  idToken: z.string().min(1),
});

export const googleCallbackSchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
});

export const googleExchangeSchema = z.object({
  code: z.string().uuid(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export type EmailPasswordLoginInput = z.infer<typeof emailPasswordLoginSchema>;
export type EmailPasswordRegisterInput = z.infer<typeof emailPasswordRegisterSchema>;
export type GoogleLoginInput = z.infer<typeof googleLoginSchema>;
export type GoogleExchangeInput = z.infer<typeof googleExchangeSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

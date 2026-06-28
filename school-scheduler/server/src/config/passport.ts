import { authTokenPayloadSchema } from "@school-scheduler/shared";
import passport from "passport";
import {
  Strategy as GoogleStrategy,
  type Profile,
  type VerifyCallback,
} from "passport-google-oauth20";
import { ExtractJwt, Strategy as JwtStrategy, type StrategyOptions } from "passport-jwt";

import { env } from "./env.js";

export const configurePassport = (): void => {
  const jwtOptions: StrategyOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: env.JWT_ACCESS_SECRET,
  };

  passport.use(
    new JwtStrategy(jwtOptions, (payload: unknown, done) => {
      const parsedPayload = authTokenPayloadSchema.safeParse(payload);

      if (!parsedPayload.success) {
        done(null, false);
        return;
      }

      done(null, {
        id: parsedPayload.data.userId,
        email: parsedPayload.data.email,
        role: parsedPayload.data.role,
        provider: "jwt",
      });
    }),
  );

  const googleClientId = env.GOOGLE_CLIENT_ID;
  const googleClientSecret = env.GOOGLE_CLIENT_SECRET;
  const googleCallbackUrl = env.GOOGLE_CALLBACK_URL;

  if (!googleClientId || !googleClientSecret || !googleCallbackUrl) {
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: googleClientId,
        clientSecret: googleClientSecret,
        callbackURL: googleCallbackUrl,
      },
      (
        _accessToken: string,
        _refreshToken: string,
        profile: Profile,
        done: VerifyCallback,
      ) => {
        done(null, {
          id: profile.id,
          email: profile.emails?.[0]?.value,
          role: "Teacher",
          provider: "google",
        });
      },
    ),
  );
};

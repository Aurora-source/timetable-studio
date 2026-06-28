import argon2 from "argon2";

const dummyPasswordHashPromise = argon2.hash("invalid-development-password");

export const hashPassword = async (password: string): Promise<string> =>
  argon2.hash(password, {
    memoryCost: 19_456,
    parallelism: 1,
    timeCost: 2,
    type: argon2.argon2id,
  });

export const verifyPassword = async (
  passwordHash: string | null,
  password: string,
): Promise<boolean> => {
  const hashToVerify = passwordHash ?? (await dummyPasswordHashPromise);

  try {
    return await argon2.verify(hashToVerify, password);
  } catch {
    return false;
  }
};

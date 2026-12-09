import { hash, verify } from "@node-rs/argon2";

// Parameter sesuai rekomendasi OWASP untuk argon2id
const OPSI = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, OPSI);
}

export async function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(passwordHash, password, OPSI);
  } catch {
    return false;
  }
}

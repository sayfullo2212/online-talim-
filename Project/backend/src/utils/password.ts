import bcrypt from "bcrypt";

const BCRYPT_ROUNDS = 12;

export interface PasswordValidation {
  valid: boolean;
  errors: string[];
}

export function validatePasswordStrength(password: string): PasswordValidation {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Parol kamida 8 ta belgidan iborat bo‘lishi kerak");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Kamida bitta kichik harf bo‘lishi kerak");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Kamida bitta katta harf bo‘lishi kerak");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Kamida bitta raqam bo‘lishi kerak");
  }
  if (!/[^a-zA-Z0-9]/.test(password)) {
    errors.push("Kamida bitta maxsus belgi bo‘lishi kerak (!@#$% va h.k.)");
  }

  return { valid: errors.length === 0, errors };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function needsRehash(hash: string): Promise<boolean> {
  try {
    return bcrypt.getRounds(hash) < BCRYPT_ROUNDS;
  } catch {
    return true;
  }
}

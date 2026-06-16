import * as jwt from "jsonwebtoken";
import { env } from "../env";

export interface AdminSession {
  userId: string;
  expiresAt: number;
}

export const generateAdminToken = (): string => {
  const payload: AdminSession = {
    userId: "admin",
    expiresAt: Date.now() + 24 * 60 * 60 * 1000,
  };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "24h" });
};

export const verifyAdminToken = (token: string): AdminSession | null => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AdminSession;
    if (decoded.expiresAt < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
};

export const validateAdminPin = (pin: string): boolean => {
  return pin === env.ADMIN_PIN;
};

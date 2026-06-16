import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: parseInt(process.env.PORT || "3001", 10),
  NODE_ENV: process.env.NODE_ENV || "development",
  FIREBASE_ADMIN_KEY: process.env.FIREBASE_ADMIN_KEY || "",
  ADMIN_PIN: process.env.ADMIN_PIN || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
};

export const validateEnv = (): void => {
  const missing: string[] = [];

  if (!env.FIREBASE_ADMIN_KEY) missing.push("FIREBASE_ADMIN_KEY");
  if (!env.ADMIN_PIN) missing.push("ADMIN_PIN");
  if (!env.JWT_SECRET) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }
};

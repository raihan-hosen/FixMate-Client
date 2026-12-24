import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

export const USER_ROLES = ["customer", "technician", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Roles a user may pick at sign-up. Everything else is coerced to customer. */
export const PUBLIC_SIGNUP_ROLES: UserRole[] = ["customer", "technician"];

/**
 * Strict server-side role safety: only 'customer' | 'technician' may come
 * from client input. Anything else (e.g. 'admin') is forced to 'customer'.
 * 'admin' can only be granted directly in the database by an operator.
 */
export function sanitizeRole(role: unknown): "customer" | "technician" {
  return role === "technician" ? "technician" : "customer";
}

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/fixmate";
if (!process.env.MONGODB_URI) {
  console.warn("MONGODB_URI not set — BetterAuth MongoDB adapter is using a localhost fallback");
}
const client = new MongoClient(uri);
const db = client.db(process.env.DB_NAME ?? "fixmate");

const trustedOrigins = [
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.BETTER_AUTH_URL,
  "http://localhost:3000",
].filter((v): v is string => Boolean(v));

export const auth = betterAuth({
  appName: "FixMate",
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  trustedOrigins,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      plan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      area: {
        type: "string",
        required: false,
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: sanitizeRole(user.role),
          },
        }),
      },
      update: {
        before: async (user) => ({
          data: {
            ...user,
            // Never let a profile update escalate role.
            ...(user.role !== undefined ? { role: sanitizeRole(user.role) } : {}),
          },
        }),
      },
    },
  },
});

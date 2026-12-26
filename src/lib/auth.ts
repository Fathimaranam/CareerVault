import { after } from "next/server";
import { createAuth } from "@/lib/create-auth";
import { createSendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";

// The login system used by the application. Use this only in server code.

function requireSetting(name: "BETTER_AUTH_SECRET" | "BETTER_AUTH_URL") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Add it to .env.local.`);
  return value;
}

export const auth = createAuth({
  prisma,
  secret: requireSetting("BETTER_AUTH_SECRET"),
  baseURL: requireSetting("BETTER_AUTH_URL"),
  sendEmail: createSendEmail({
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.EMAIL_FROM,
    isDevelopment: process.env.NODE_ENV === "development",
  }),
  // Next.js finishes this work before the server is allowed to stop.
  runAfterResponse: (task) => after(task),
});
